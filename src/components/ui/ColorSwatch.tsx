import { cn } from "@/lib/cn";

/**
 * Color Swatch (2026-12-09, Figma에 아직 없음 → 코드 먼저)
 * 색 한 칸. 누를 수 없는 표시다: 고르기는 Color Picker가, 끌기·누르기는 Task Item이 맡는다
 * variant 속성 → props: Size = Large | Small → size
 *   Large: size-icon-lg(20), 라운드 radius/md(8). Color Picker의 견본
 *   Small: size-icon-2xs(12), 라운드 radius/sm(4). 월 뷰 일정 줄(Task Item Type=Month)의 카테고리 색
 *   Color: 칠할 색. 시맨틱 컬러 변수 (예: "var(--denotives-violet)") → color
 */
export type ColorSwatchSize = "large" | "small";

type ColorSwatchProps = {
  size?: ColorSwatchSize;
  /** 시맨틱 컬러 변수. 예: "var(--denotives-violet)" */
  color: string;
};

const SIZE_CLASS: Record<ColorSwatchSize, string> = {
  large: "size-icon-lg rounded-md",
  small: "size-icon-2xs rounded-sm",
};

export function ColorSwatch({ size = "large", color }: ColorSwatchProps) {
  return <span aria-hidden className={cn("block shrink-0", SIZE_CLASS[size])} style={{ backgroundColor: color }} />;
}
