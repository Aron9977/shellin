import { cn } from "@/lib/cn";

/**
 * Scroll Bar (Figma: Scroll Bar, 24:51608)
 * variant 속성: Size = Small | Medium, Percent = 100% | 75% | 50% | 25%, Position = Top | Center | Bottom
 * Home에서 쓰는 Size=Small, Position=Center, Percent=75% | 50%만 만든다.
 *   너비 9 (안쪽 3), 막대 너비 3, radius/full, 채움 fill/strong, 배경 흐림 64
 *   막대 길이 = 트랙 길이 × Percent, 가운데 정렬
 * Percent·Position에 숫자(0~100)를 주면 실제 스크롤처럼 막대 길이와 위치를 그 값으로 그린다.
 *   percent = 보이는 비율, position = 움직일 수 있는 범위 안의 위치 (0 맨 위 ~ 100 맨 아래)
 * Home에서는 인스턴스 투명도가 61%라 쓰는 곳에서 className으로 준다.
 */
export type ScrollBarSize = "small";
export type ScrollBarPercent = "75%" | "50%";
export type ScrollBarPosition = "center";

type ScrollBarProps = {
  size?: ScrollBarSize;
  /** Figma "Percent" 또는 실제 보이는 비율(0~100) */
  percent?: ScrollBarPercent | number;
  /** Figma "Position" 또는 실제 위치(0~100) */
  position?: ScrollBarPosition | number;
  className?: string;
};

export function ScrollBar({ percent = "75%", position = "center", className }: ScrollBarProps) {
  const height = typeof percent === "number" ? `${percent}%` : percent;
  const live = typeof position === "number";
  return (
    <div
      aria-hidden
      className={cn("flex h-full w-scrollbar shrink-0 items-center justify-center p-3", className)}
    >
      <div className="relative flex h-full w-scrollbar-thumb items-center">
        <span
          className={cn(
            "interaction w-full rounded-full bg-fill-strong backdrop-blur-[var(--blur-chrome)]",
            live && "absolute",
          )}
          style={live ? { height, top: `calc((100% - ${height}) * ${position / 100})` } : { height }}
        />
      </div>
    </div>
  );
}
