import { cn } from "@/lib/cn";

/**
 * Divider (Figma: Divider/Divider, 21:48395)
 * variant 속성: Variant = Normal, Vertical = True | False
 *   Vertical=False: 1px 선, line/alternative
 *   Vertical=True: 1px 선, line/alternative (2026-12-08 사용자 결정, Figma 원본은 line/normal → Figma도 바꿀 예정)
 * Figma Home의 GNB 안 Divider는 인스턴스에서 투명도를 따로 낮춘 것이라, 쓰는 곳에서 className으로 준다.
 */
type DividerProps = {
  vertical?: boolean;
  className?: string;
};

export function Divider({ vertical = false, className }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={cn(
        "shrink-0",
        vertical ? "w-hairline self-stretch bg-line-alternative" : "h-hairline w-full bg-line-alternative",
        className,
      )}
    />
  );
}
