import { cn } from "@/lib/cn";
import { NumberButton } from "./ui/NumberButton";

/**
 * Day Label (Figma: Day Label, 16:39440)
 * 시간표 요일 헤더의 날짜·요일 표시. 오늘이면 "오늘" 배지를 붙인다.
 * 구조: Day Label > Date · Weekday + (Today일 때) Number Button(Selected=False, Disable=True, "오늘")
 * Active(회색 박스)는 투데이 패널이 보고 있는 날짜다. 누르면(onClick) 투데이가 그 날짜로 옮겨 간다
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
  /** 누르면 투데이 패널을 이 날짜로 옮긴다 */
  onClick?: () => void;
};

export function DayLabel({ state = "default", date, day, today = false, onClick }: DayLabelProps) {
  const active = state === "active";

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "interaction flex h-day-label items-center gap-1 pl-1",
        "[--interaction-inset:calc(-1*var(--space-3xs))] [--interaction-radius:var(--radius-md)]",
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
          "relative flex items-center gap-1 whitespace-nowrap",
          active
            ? "typo-caption-1-tabular-medium text-label-normal"
            : "typo-caption-1-tabular-regular text-label-neutral",
        )}
      >
        <span>{date}</span>
        <span>{day}</span>
      </span>
      {today && (
        // Number Button 인스턴스: Selected=False, Disable=True (칸 없음, 회색 글자)
        <NumberButton selected={false} disable className="relative">
          오늘
        </NumberButton>
      )}
    </button>
  );
}
