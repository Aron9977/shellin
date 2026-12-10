import { cn } from "@/lib/cn";
import { OPACITY_CLASS, type Opacity } from "@/lib/opacity";

/**
 * Divider (Figma: Divider/Divider, 21:48395)
 * variant 속성: Variant = Normal, Vertical = True | False
 *   Vertical=False: 1px 선, line/alternative
 *   Vertical=True: 1px 선, line/alternative (2026-12-08 사용자 결정, Figma 원본은 line/normal → Figma도 바꿀 예정)
 * Opacity (코드 전용, 2026-12-09): Figma Home·설정의 Divider는 인스턴스에서 투명도만 낮춘 것이라 prop으로 받는다.
 *   28 = GNB·설정의 선, 35 = GNB 인박스 검색창 아래 선, 52 = 시간표의 요일 줄 아래 선(2026-12-10, 28이 너무 옅어서). 주지 않으면 100%
 */
type DividerProps = {
  vertical?: boolean;
  /** 선 투명도 (scale 토큰 opacity/* 숫자). 주지 않으면 100% */
  opacity?: Extract<Opacity, 28 | 35 | 52>;
  /** 놓는 자리 조정만 (두께 half-hairline, z-index 등) */
  className?: string;
};

export function Divider({ vertical = false, opacity, className }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={cn(
        "shrink-0",
        vertical ? "w-hairline self-stretch bg-line-alternative" : "h-hairline w-full bg-line-alternative",
        opacity && OPACITY_CLASS[opacity],
        className,
      )}
    />
  );
}
