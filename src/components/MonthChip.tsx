import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";
import type { TaskStatus } from "@/types/task";

/**
 * Month Chip (2026-12-09, Figma에 아직 없음 → 코드 먼저) — Month Grid의 리소스
 * 월 뷰 날짜 칸(Month Cell) 안의 일정 한 줄: 카테고리 색 점 + 시작 시각 + 제목
 * variant 속성 → props: Status(Not Started, In Progress, Completed) → status, Interaction(Default, Focused, Pressed) → interaction
 *   높이 --size-month-chip-h, 좌우 space/2xs, 간격 space/2xs, 라운드 radius/xs, 인터랙션 레이어
 *   Color: 카테고리 색 점 (size-icon-2xs, 원)
 *   Time: 시작 시각. Caption 1/Tabular - Regular, label/alternative. 시간이 없는 일정은 없다
 *   Title: Caption 1/Tabular - Regular, label/normal, 한 줄 말줄임
 *   Status=Completed: 제목 label/assistive + 취소선. Not Started와 In Progress는 모양이 같다
 *   Interaction=Focused: 배경 fill/alternative (Task Detail·Task Menu가 떠 있을 때)
 *   Interaction=Pressed: 전체 opacity/52 (끄는 동안 제자리에 남은 일정)
 * 끌기·누르기 연결은 Month Grid가 한다 (ref와 나머지 속성을 그대로 받는다).
 */
export type MonthChipInteraction = "default" | "focused" | "pressed";

type MonthChipProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  ref?: Ref<HTMLDivElement>;
  title: ReactNode;
  /** 시작 시각 "07:30". 시간이 없는 일정은 주지 않는다 */
  time?: string;
  /** 카테고리 색 토큰. 예: "var(--denotives-violet)" */
  color?: string;
  status?: TaskStatus;
  /** 상태를 강제로 보여 줄 때 쓴다. default면 실제 마우스 상태를 따른다 */
  interaction?: MonthChipInteraction;
};

export function MonthChip({
  ref,
  title,
  time,
  color = "var(--label-assistive)",
  status = "not_started",
  interaction = "default",
  className,
  ...rest
}: MonthChipProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "interaction flex h-[var(--size-month-chip-h)] min-w-0 shrink-0 items-center gap-2xs rounded-xs px-2xs outline-none",
        interaction === "pressed" && "opacity-[var(--opacity-52)]",
        interaction === "focused" && "bg-fill-alternative",
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="size-icon-2xs shrink-0 rounded-full" style={{ backgroundColor: color }} />
      {time && <span className="shrink-0 typo-caption-1-tabular-regular text-label-alternative">{time}</span>}
      <span
        className={cn(
          "min-w-0 flex-1 truncate typo-caption-1-tabular-regular",
          status === "completed" ? "text-label-assistive line-through" : "text-label-normal",
        )}
      >
        {title}
      </span>
    </div>
  );
}
