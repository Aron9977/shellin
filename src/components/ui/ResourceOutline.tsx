import { cn } from "@/lib/cn";

/**
 * Resource/Outline (Figma: Resource/Outline, 364:80764)
 * Select 입력 상자의 테두리와 그림자. 부모 크기에 꽉 차게 깐다.
 * variant 속성 → props: Focus → focus
 * Figma 레이어 (라운드: 컴포넌트는 radius/lg. 코드에서는 감싼 상자의 라운드를 그대로 따른다)
 *   Inner Border: 안쪽 1px, line/neutral (2026-12-03 Figma 수정: Focus=True도 line/neutral)
 *   Drop Shadow: Shadow/Xsmall
 */
type ResourceOutlineProps = {
  focus?: boolean;
  className?: string;
};

export function ResourceOutline({ focus = false, className }: ResourceOutlineProps) {
  return (
    <span aria-hidden data-focus={focus || undefined} className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", className)}>
      <span className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-line-neutral" />
      <span className="absolute inset-0 rounded-[inherit] shadow-xsmall" />
    </span>
  );
}
