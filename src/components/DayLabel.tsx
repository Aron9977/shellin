import { cn } from "@/lib/cn";

/**
 * Day Label (Figma: Day Label, 16:39440)
 * 시간표 요일 헤더의 날짜·요일 표시. 오늘이면 "오늘" 배지를 붙인다.
 * variant 속성 (PRD 6장): State = Default | Active
 * 컴포넌트 속성: Today, Date, Day
 */
export type DayLabelState = "default" | "active";

type DayLabelProps = {
  state?: DayLabelState;
  /** 날짜 숫자. 예: "12" */
  date: string;
  /** 요일. 예: "화" */
  day: string;
  today?: boolean;
  className?: string;
};

export function DayLabel({ state = "default", date, day, today = false, className }: DayLabelProps) {
  const active = state === "active";

  return (
    <div
      className={cn(
        "interaction flex h-day-label items-center gap-day-label-gap pl-hairline",
        "[--interaction-inset:calc(-1*var(--space-3xs))] [--interaction-radius:var(--radius-md)]",
        className,
      )}
    >
      {active && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[var(--space-day-label-active-inset)] overflow-clip rounded-md bg-fill-alternative opacity-[var(--opacity-74)]"
        >
          <span className="absolute inset-x-[calc(var(--space-lg)-var(--space-3xs))] top-1/2 h-icon-xl -translate-y-1/2 rounded-md bg-fill-normal opacity-[var(--opacity-74)] blur-[var(--blur-day-label-active)]" />
        </span>
      )}
      <span
        className={cn(
          "relative flex items-center gap-day-label-gap whitespace-nowrap typo-caption1",
          active
            ? "font-medium tracking-[var(--caption1-medium-tracking)] text-label-normal"
            : "font-normal text-label-neutral",
        )}
      >
        <span>{date}</span>
        <span>{day}</span>
      </span>
      {today && (
        <span
          className={cn(
            "relative flex items-center justify-center p-3xs typo-caption1 font-normal text-label-alternative",
            active ? "rounded-day-badge" : "rounded-md",
          )}
        >
          오늘
        </span>
      )}
    </div>
  );
}
