/**
 * Figma 인스턴스에서 투명도만 낮춰 쓰는 것을 컴포넌트의 `opacity` prop으로 받는다 (2026-12-09 결정).
 * Divider, Icon Button, Text Button이 같은 이름·같은 값으로 쓴다.
 * 값은 scale 토큰 opacity/* 의 숫자다. 제품에서 쓰는 것만 둔다.
 */
export type Opacity = 28 | 35 | 52 | 61 | 74;

export const OPACITY_CLASS: Record<Opacity, string> = {
  28: "opacity-[var(--opacity-28)]",
  35: "opacity-[var(--opacity-35)]",
  52: "opacity-[var(--opacity-52)]",
  61: "opacity-[var(--opacity-61)]",
  74: "opacity-[var(--opacity-74)]",
};
