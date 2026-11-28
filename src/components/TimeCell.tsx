import { cn } from "@/lib/cn";

/**
 * Time Cell (Figma: Time Cell, 16:33253)
 * 시간표의 1시간 칸. 15분 단위 Quarter Slot 4개로 나뉜다.
 * variant 속성 (PRD 6장): State = Default | Highlighted | Guide
 * 컴포넌트 속성: Weekend (주말 칸은 fill-alternative 16%를 덮는다)
 *   Guide: 테두리가 진해지고 15분 구분선이 보인다 (드래그 중 놓을 위치 안내)
 *   Highlighted: Figma에서는 주말 배경이 한 겹 더 덮인다
 */
export type TimeCellState = "default" | "highlighted" | "guide";

type TimeCellProps = {
  state?: TimeCellState;
  weekend?: boolean;
  /** "all-day"면 종일 행 높이(32px)로 그린다 */
  size?: "hour" | "all-day";
  className?: string;
};

const QUARTERS = [0, 1, 2, 3] as const;

export function TimeCell({
  state = "default",
  weekend = false,
  size = "hour",
  className,
}: TimeCellProps) {
  const guide = state === "guide";

  return (
    <div
      className={cn(
        "relative flex w-full flex-col border-solid border-[length:var(--size-timecell-border)]",
        size === "hour" ? "h-hour" : "h-control-md",
        guide ? "border-line-strong" : "border-timecell-border",
        className,
      )}
    >
      {size === "hour" &&
        QUARTERS.map((quarter) => (
          <div
            key={quarter}
            data-quarter={quarter}
            className={cn(
              "min-h-0 w-full flex-1",
              guide &&
                "border-b-[length:var(--size-timecell-guide)] border-solid border-line-alternative opacity-[var(--opacity-35)]",
            )}
          />
        ))}
      {!guide && weekend && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-fill-alternative opacity-[var(--opacity-16)]"
        />
      )}
      {state === "highlighted" && weekend && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-fill-alternative opacity-[var(--opacity-16)]"
        />
      )}
    </div>
  );
}
