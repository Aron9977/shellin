/**
 * 대상(anchor) 옆에 뜨는 판의 자리 계산 (2026-12-15, Guide Popover · Coach Mark가 같이 쓴다. 이전에는 CoachMark 안에 있었다)
 *   판을 대상의 고른 쪽(side)에 놓는다. 그쪽에 자리가 없고 반대쪽에 있으면 반대쪽에 놓는다
 *   판은 대상의 가운데에 맞추고 화면 가장자리(edge) 안으로 당긴다
 *   꼬리(tail)는 판의 가장자리를 따라 대상의 가운데를 가리키고, 판 모서리에서 inset 이상 떨어진다
 */
export type AnchorSide = "top" | "bottom" | "left" | "right";
export type Anchor = { x: number; y: number; width: number; height: number };
export type AnchorPlace = { left: number; top: number; side: AnchorSide; tail: number };

export const OPPOSITE_SIDE: Record<AnchorSide, AnchorSide> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** CSS 변수(px 토큰)를 숫자로 */
export function tokenPx(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, Math.max(min, max)));

export function placeBeside(
  panel: HTMLElement,
  anchor: Anchor,
  preferred: AnchorSide,
  { gap, edge, inset }: { gap: number; edge: number; inset: number },
): AnchorPlace {
  // offsetWidth·Height는 나타나는 움직임(translate)의 영향을 받지 않는다
  const w = panel.offsetWidth;
  const h = panel.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const room: Record<AnchorSide, number> = {
    top: anchor.y - edge,
    bottom: vh - (anchor.y + anchor.height) - edge,
    left: anchor.x - edge,
    right: vw - (anchor.x + anchor.width) - edge,
  };
  const need = (s: AnchorSide) => (s === "top" || s === "bottom" ? h : w) + gap;
  const side = room[preferred] < need(preferred) && room[OPPOSITE_SIDE[preferred]] >= need(preferred) ? OPPOSITE_SIDE[preferred] : preferred;

  const centerX = anchor.x + anchor.width / 2;
  const centerY = anchor.y + anchor.height / 2;
  let left: number;
  let top: number;
  if (side === "top" || side === "bottom") {
    left = centerX - w / 2;
    top = side === "top" ? anchor.y - gap - h : anchor.y + anchor.height + gap;
  } else {
    top = centerY - h / 2;
    left = side === "left" ? anchor.x - gap - w : anchor.x + anchor.width + gap;
  }
  left = clamp(left, edge, vw - w - edge);
  top = clamp(top, edge, vh - h - edge);
  const tail = side === "top" || side === "bottom" ? clamp(centerX - left, inset, w - inset) : clamp(centerY - top, inset, h - inset);
  return { left: Math.round(left), top: Math.round(top), side, tail: Math.round(tail) };
}

export const samePlace = (a: AnchorPlace | null, b: AnchorPlace) =>
  !!a && a.left === b.left && a.top === b.top && a.side === b.side && a.tail === b.tail;
