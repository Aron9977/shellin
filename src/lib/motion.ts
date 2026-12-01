/**
 * CSS 변수에 적은 시간(--duration-*)을 ms 숫자로 읽는다.
 * 배포 빌드는 CSS를 줄이면서 "360ms"를 ".36s"로 바꾸므로, 단위를 보고 바꿔야 한다.
 * 값이 없거나 읽을 수 없으면 0
 */
export function cssDuration(name: string, el: Element = document.documentElement): number {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  const amount = parseFloat(value);
  if (!Number.isFinite(amount)) return 0;
  return value.endsWith("ms") ? amount : value.endsWith("s") ? amount * 1000 : amount;
}
