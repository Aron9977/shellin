import { cn } from "@/lib/cn";

/**
 * Resource/Outline (Figma: Resource/Outline, 364:80764)
 * Select 입력 상자의 테두리와 그림자. 부모 크기에 꽉 차게 깐다.
 * variant 속성 → props: Focus → focus
 * Figma 레이어 (라운드 radius/sm)
 *   Inner Border: 안쪽 1px. Focus=False line/neutral, Focus=True label/normal 43%
 *   Drop Shadow: Shadow/Xsmall
 */
type ResourceOutlineProps = {
  focus?: boolean;
  className?: string;
};

export function ResourceOutline({ focus = false, className }: ResourceOutlineProps) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-sm", className)}>
      <span
        className={cn(
          "absolute inset-0 rounded-sm ring-1 ring-inset",
          focus ? "ring-label-normal opacity-[var(--opacity-43)]" : "ring-line-neutral",
        )}
      />
      <span className="absolute inset-0 rounded-sm shadow-xsmall" />
    </span>
  );
}
