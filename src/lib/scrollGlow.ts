/**
 * 스크롤 빛: 목록 내용이 목록 윗변을 넘으면 그 위(헤더)에 은은한 흰 빛을 켠다 (Figma Today Panel Scroll=True의 Header > Gradient)
 * 넘은 거리 GLOW_STEP(px)마다 16 → 28 → 43 → 52%, 그 뒤로는 52% 유지. 돌아오면 같은 순서로 옅어진다
 * 투데이 패널과 GNB 인박스가 같이 쓴다
 */
export const GLOW_STEP = 12;

export const GLOW_OPACITY = [
  "opacity-0",
  "opacity-[var(--opacity-16)]",
  "opacity-[var(--opacity-28)]",
  "opacity-[var(--opacity-43)]",
  "opacity-[var(--opacity-52)]",
] as const;

export const GLOW_MAX = GLOW_OPACITY.length - 1;

/** GNB 인박스는 한 단계 더 밝게 끝난다: … → 52 → 61% (사용자 요청) */
export const GNB_GLOW_OPACITY = [...GLOW_OPACITY, "opacity-[var(--opacity-61)]"] as const;

/** 목록 스크롤 위치와 내용 위 여백으로 단계(0 ~ max)를 정한다 */
export function glowLevel(scrollTop: number, paddingTop = 0, max = GLOW_MAX): number {
  const over = scrollTop - paddingTop;
  return over <= 0 ? 0 : Math.min(max, Math.floor(over / GLOW_STEP) + 1);
}
