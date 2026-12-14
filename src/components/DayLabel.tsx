import { cn } from "@/lib/cn";

/**
 * Day Label (Figma: Day Label, 16:39440)
 * 시간표 요일 헤더의 날짜·요일 표시. 오늘이면 날짜 아래에 "오늘" 글자를 붙인다.
 * 구조: Day Label (세로) > [Date · Weekday] + "오늘"
 *   "오늘": 날짜·요일과 같은 글자 스타일(Caption 1/Tabular - Regular, Active면 Medium), 색 label/alternative, 날짜 아래 space/2xs(4)
 *   (2026-12-15: 날짜 오른쪽 space/xs → 날짜 아래 space/2xs. 열이 좁아져도 날짜가 밀리지 않는다)
 *   오늘이 아닌 날도 "오늘" 자리를 비워 둔다(보이지 않음): 오늘이 있는 주와 없는 주의 헤더 높이가 같다
 *   (2026-12-14: 이전에는 Number Button(Selected=False, Disable=True) 배지였다)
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
  // 날짜·요일과 "오늘"이 같이 쓰는 글자 스타일
  const typo = active ? "typo-caption-1-tabular-medium" : "typo-caption-1-tabular-regular";

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "interaction flex flex-col items-center gap-2xs",
        "[--interaction-inset:calc(-1*var(--space-3xs))] [--interaction-radius:var(--radius-md)]",
      )}
    >
      <span className="relative flex h-day-label items-center pl-1">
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
          typo,
          active ? "text-label-normal" : "text-label-neutral",
        )}
      >
        <span>{date}</span>
        <span>{day}</span>
      </span>
      </span>
      {/* 날짜·요일과 같은 글자 스타일, 색만 label/alternative. 날짜와의 간격은 버튼의 gap(space/2xs). 오늘이 아니면 자리만 차지한다 */}
      <span aria-hidden={!today} className={cn("relative whitespace-nowrap text-label-alternative", typo, !today && "invisible")}>
        오늘
      </span>
    </button>
  );
}
