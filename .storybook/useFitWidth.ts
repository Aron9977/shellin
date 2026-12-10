import { useEffect } from "react";

/**
 * 가로에 맞춰 보기 (2026-12-10): 화면(Screens)·화면 단위 컴포넌트(Compositions)는 캔버스보다 넓어 옆이 잘렸다.
 * 내용이 캔버스보다 넓으면 스토리가 그려지는 iframe을 내용 너비만큼 넓힌 뒤 통째로 줄여(transform: scale) 가로에 맞춘다.
 *   - iframe 안에서 줄이지 않고 iframe 자체를 줄인다. 안에서 줄이면(zoom·transform) 떠 있는 판(Popover)과 드래그 중 모양의 좌표가 어긋난다
 *   - 내용이 캔버스보다 좁으면 아무것도 하지 않는다 (원래 크기 그대로)
 *   - iframe만 따로 열었을 때(스크린샷, Chromatic)는 바깥 틀이 없어 아무것도 하지 않는다
 */
export function useFitWidth(enabled: boolean) {
  useEffect(() => {
    const frame = window.frameElement as HTMLElement | null;
    const host = frame?.parentElement;
    const outer = host?.ownerDocument.defaultView;
    if (!enabled || !frame || !host || !outer) return;

    const root = document.documentElement;
    const reset = () => {
      frame.style.width = "";
      frame.style.height = "";
      frame.style.transform = "";
      frame.style.transformOrigin = "";
    };
    const fit = () => {
      // 원래 크기로 되돌려 내용이 얼마나 넓은지 잰 뒤, 같은 프레임 안에서 다시 맞춘다 (깜빡이지 않는다)
      reset();
      const available = host.clientWidth;
      const needed = root.scrollWidth;
      if (!available || needed <= available + 1) return;
      const scale = available / needed;
      frame.style.width = `${needed}px`;
      frame.style.height = `${host.clientHeight / scale}px`;
      frame.style.transformOrigin = "0 0";
      frame.style.transform = `scale(${scale})`;
    };

    let raf = 0;
    const schedule = () => {
      outer.cancelAnimationFrame(raf);
      raf = outer.requestAnimationFrame(fit);
    };
    fit();
    // 캔버스 크기가 바뀌거나(창·사이드바·애드온 패널) 내용 너비가 바뀌면(패널 너비 조절 등) 다시 맞춘다
    const hostObserver = new outer.ResizeObserver(schedule);
    hostObserver.observe(host);
    const contentObserver = new ResizeObserver(schedule);
    contentObserver.observe(document.body);
    return () => {
      outer.cancelAnimationFrame(raf);
      hostObserver.disconnect();
      contentObserver.disconnect();
      reset();
    };
  }, [enabled]);
}
