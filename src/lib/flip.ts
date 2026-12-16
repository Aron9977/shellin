import { useLayoutEffect, useRef, type RefObject } from "react";
import { cssDuration } from "./motion";

/**
 * 목록 순서가 바뀌면 행이 옛 자리에서 새 자리로 미끄러진다 (FLIP). 투데이·인박스 목록이 같이 쓴다.
 *   rowRefs: 움직일 행들 (key → 요소). 제목처럼 행이 아닌 것도 넣으면 같이 움직인다
 *   root: 위치를 재는 기준. 스크롤하는 목록이면 그 요소를 주면 스크롤과 상관없이 잰다
 * 속도와 곡선은 --duration-today-reorder, --ease-today-reorder. 움직임 줄이기 설정이면 바로 옮긴다.
 * 돌려주는 lastTops로 다음에 비교할 위치를 바꿀 수 있다 (놓은 일정을 손에 들려 있던 자리에서 시작한 것으로 기록할 때).
 *   startLefts: 다음 한 번만 쓰는 가로 시작 거리 (key → 제자리에서 오른쪽으로 몇 px 떨어진 데서 시작할지). 쓰고 나면 비운다.
 *   끌어 놓은 일정이 손에 들려 있던 자리(가로·세로)에서 제자리로 한 번에 내려앉게 할 때 쓴다 (2026-12-10)
 */
export function useFlip(
  root: RefObject<HTMLElement | null>,
  rowRefs: RefObject<Map<string, HTMLElement>>,
  startLefts?: RefObject<Map<string, number>>,
) {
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
      const dx = startLefts?.current.get(id) ?? 0;
      if (reordered && !reduce && before !== undefined && (Math.abs(before - top) > 0.5 || Math.abs(dx) > 0.5)) {
        // 움직이던 중이면 지금 보이는 자리에서 이어서 움직인다
        row.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && a.cancel());
        row.animate([{ transform: `translate(${dx}px, ${before - top + moving}px)` }, { transform: "none" }], { duration, easing });
      }
    });
    startLefts?.current.clear();
    lastTops.current = next;
  });
  return lastTops;
}

/**
 * 지금 보이는 위치를 lastTops에 다시 기록한다 (2026-12-16). 렌더 없이 행이 옮겨진 뒤에 부른다.
 * 예: 인박스에서 빠지는 행은 CSS로 접히며 아래 행을 끌어올리는데, 그 사이 렌더가 없어 lastTops는 접히기 전 위치로 남는다.
 * 접힌 행을 지우는 렌더에서 순서가 바뀌어 FLIP이 돌면, 이미 올라온 행이 옛 위치로 튀었다가 다시 올라왔다(온보딩 2단계 끊김).
 */
export function recordTops(
  root: RefObject<HTMLElement | null>,
  rowRefs: RefObject<Map<string, HTMLElement>>,
  lastTops: RefObject<Map<string, number>>,
) {
  const el = root.current;
  if (!el) return;
  const rootTop = el.getBoundingClientRect().top - el.scrollTop;
  rowRefs.current.forEach((row, id) => {
    const moving = new DOMMatrixReadOnly(getComputedStyle(row).transform).m42;
    lastTops.current.set(id, row.getBoundingClientRect().top - rootTop - moving);
  });
}

/**
 * 놓을 자리(회색 칸)가 처음 나타날 때만 펼쳐지며 나타난다 (CSS inbox-filter-in과 같은 움직임: 높이 0 → 제 높이, space/2xs 아래에서 떠오름).
 * CSS 애니메이션 클래스로 하면 안 된다: 커서를 따라 아래로 옮길 때마다 React가 그 요소를 DOM에서 다시 꽂고,
 * 그때마다 애니메이션이 처음부터 다시 돌아 칸이 접혔다 펼쳐져 커서를 못 따라온다 (2026-12-10 고침).
 * 그래서 나타나는 순간에만 스크립트로 한 번 돌린다. 자리를 옮길 때는 useFlip이 다른 행처럼 미끄러뜨린다.
 */
export function useOpenOnce(ref: RefObject<HTMLElement | null>, present: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!present || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const styles = getComputedStyle(document.documentElement);
    el.animate(
      [
        { opacity: 0, translate: `0 ${styles.getPropertyValue("--space-2xs").trim()}`, gridTemplateRows: "0fr" },
        { opacity: 1, translate: "0 0", gridTemplateRows: "1fr" },
      ],
      {
        duration: cssDuration("--duration-inbox-filter"),
        easing: styles.getPropertyValue("--ease-inbox-filter").trim() || "ease-out",
      },
    );
  }, [ref, present]);
}
