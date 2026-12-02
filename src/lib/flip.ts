import { useLayoutEffect, useRef, type RefObject } from "react";
import { cssDuration } from "./motion";

/**
 * 목록 순서가 바뀌면 행이 옛 자리에서 새 자리로 미끄러진다 (FLIP). 투데이·인박스 목록이 같이 쓴다.
 *   rowRefs: 움직일 행들 (key → 요소). 제목처럼 행이 아닌 것도 넣으면 같이 움직인다
 *   root: 위치를 재는 기준. 스크롤하는 목록이면 그 요소를 주면 스크롤과 상관없이 잰다
 * 속도와 곡선은 --duration-today-reorder, --ease-today-reorder. 움직임 줄이기 설정이면 바로 옮긴다.
 * 돌려주는 lastTops로 다음에 비교할 위치를 바꿀 수 있다 (놓은 일정을 놓을 자리에서 시작한 것으로 기록할 때)
 */
export function useFlip(root: RefObject<HTMLElement | null>, rowRefs: RefObject<Map<string, HTMLElement>>) {
  const lastTops = useRef(new Map<string, number>());
  const lastOrder = useRef("");
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const rootTop = el.getBoundingClientRect().top - el.scrollTop;
    const styles = getComputedStyle(document.documentElement);
    const duration = cssDuration("--duration-today-reorder");
    const easing = styles.getPropertyValue("--ease-today-reorder").trim() || "ease-out";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 순서가 그대로면(글꼴이 늦게 불러와져 줄 높이가 바뀐 경우 등) 위치만 기록하고 움직이지 않는다
    const order = [...rowRefs.current.entries()]
      .sort(([, a], [, b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .map(([id]) => id)
      .join("|");
    const reordered = order !== lastOrder.current;
    lastOrder.current = order;
    const next = new Map<string, number>();
    rowRefs.current.forEach((row, id) => {
      // 움직이는 중인 행은 지금 transform을 빼고 레이아웃 위치로 기록한다 (안 그러면 멈춰 있던 행까지 조금씩 다시 움직인다)
      const moving = new DOMMatrixReadOnly(getComputedStyle(row).transform).m42;
      const top = row.getBoundingClientRect().top - rootTop - moving;
      next.set(id, top);
      const before = lastTops.current.get(id);
      if (reordered && !reduce && before !== undefined && Math.abs(before - top) > 0.5) {
        // 움직이던 중이면 지금 보이는 자리에서 이어서 움직인다
        row.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && a.cancel());
        row.animate([{ transform: `translateY(${before - top + moving}px)` }, { transform: "none" }], { duration, easing });
      }
    });
    lastTops.current = next;
  });
  return lastTops;
}
