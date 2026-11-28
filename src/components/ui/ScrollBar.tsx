import { cn } from "@/lib/cn";

/**
 * Scroll Bar (Figma: Scroll Bar, 24:51608)
 * variant 속성: Size = Small | Medium, Percent = 100% | 75% | 50% | 25%, Position = Top | Center | Bottom
 * Home에서 쓰는 Size=Small, Position=Center, Percent=75% | 50%만 만든다.
 *   너비 9 (안쪽 3), 막대 너비 3, radius/full, 채움 fill/strong, 배경 흐림 64
 *   막대 길이 = 트랙 길이 × Percent, 가운데 정렬
 * 스크롤 위치와 연결하는 동작은 없다. 모습만 그린다.
 * Home에서는 인스턴스 투명도가 61%라 쓰는 곳에서 className으로 준다.
 */
export type ScrollBarSize = "small";
export type ScrollBarPercent = "75%" | "50%";
export type ScrollBarPosition = "center";

type ScrollBarProps = {
  size?: ScrollBarSize;
  percent?: ScrollBarPercent;
  position?: ScrollBarPosition;
  className?: string;
};

export function ScrollBar({ percent = "75%", className }: ScrollBarProps) {
  return (
    <div
      aria-hidden
      className={cn("flex h-full w-scrollbar shrink-0 items-center justify-center p-scrollbar-pad", className)}
    >
      <div className="relative flex h-full w-scrollbar-thumb items-center">
        <span
          className="interaction w-full rounded-full bg-fill-strong backdrop-blur-[var(--blur-chrome)]"
          style={{ height: percent }}
        />
      </div>
    </div>
  );
}
