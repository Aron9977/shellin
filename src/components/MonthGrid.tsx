"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { DAY_DROP_PREFIX, dragId, type DragData, type DropData } from "@/lib/drag";
import { dateParts, formatTime, monthGrid, monthOf } from "@/lib/schedule";
import { useTaskActive, useTaskPointer } from "@/lib/task-actions";

/**
 * Month Grid (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전) — 타임블록 월 뷰
 *   Weekday: 월~일, Caption 2/Regular label/alternative, 가운데, 위아래 space/xs
 *   날짜 칸 6줄 × 7칸: 테두리 Time Cell과 같은 0.5px(timecell-border), 안쪽 space/2xs
 *     날짜: Label 1/Tabular - Regular label/normal. 다른 달 label/disable. 오늘은 primary/normal 원(흰 글자)
 *     투데이 날짜(선택)는 칸 배경 fill/alternative
 *     일정 줄(높이 --size-month-chip-h): 카테고리 색 점(size-icon-2xs) + 시작 시각 + 제목, Caption 1/Tabular - Regular.
 *       시간 있는 일정이 위(시작 순), 완료 일정은 label/assistive + 취소선. 넘치면 "+n" (label/alternative)
 *   동작: 날짜 칸을 누르면 onSelectDate(투데이 날짜). 일정을 누르면 Task Detail, 우클릭 Task Menu (lib/task-actions).
 *     일정을 끌어 다른 날짜 칸에 놓으면 날짜만 바뀐다(시간 유지, drop kind "day")
 */
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
/** 한 칸에 보여 줄 일정 수. 넘치면 +n */
const MAX_CHIPS = 4;

type MonthGridProps = {
  /** 보여 줄 달 "2026-10" (또는 그 달의 아무 날짜) */
  month: string;
  today?: string;
  /** 투데이 날짜 (칸 배경) */
  selectedDate?: string;
  /** 날짜가 있는 일정 */
  tasks: Task[];
  categories: Category[];
  onSelectDate?: (date: string) => void;
  className?: string;
};

export function MonthGrid({ month: monthProp, today, selectedDate, tasks, categories, onSelectDate, className }: MonthGridProps) {
  const month = monthOf(monthProp);
  const days = monthGrid(month);
  const colorOf = (id?: string) => {
    const c = categories.find((x) => x.id === id);
    return c ? `var(--${c.color})` : "var(--label-assistive)";
  };
  const tasksOn = (date: string) =>
    tasks
      .filter((t) => t.date === date)
      .sort((a, b) => (a.startTime ?? "99") .localeCompare(b.startTime ?? "99"));

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="grid grid-cols-7">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-xs text-center typo-caption-2-regular text-label-alternative">
            {d}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6 border-t-[length:var(--size-timecell-border)] border-l-[length:var(--size-timecell-border)] border-solid border-timecell-border">
        {days.map((date) => {
          const items = tasksOn(date);
          return (
            <DayCell
              key={date}
              date={date}
              outside={monthOf(date) !== month}
              today={date === today}
              selected={date === selectedDate}
              onSelect={() => onSelectDate?.(date)}
            >
              {items.slice(0, MAX_CHIPS).map((task) => (
                <MonthChip key={task.id} task={task} color={colorOf(task.categoryId)} />
              ))}
              {items.length > MAX_CHIPS && (
                <span className="px-2xs typo-caption-1-tabular-regular text-label-alternative">+{items.length - MAX_CHIPS}</span>
              )}
            </DayCell>
          );
        })}
      </div>
    </div>
  );
}

/** 날짜 칸: 누르면 그 날짜를 고르고, 일정을 놓을 수 있다 */
function DayCell({
  date,
  outside,
  today,
  selected,
  onSelect,
  children,
}: {
  date: string;
  outside: boolean;
  today: boolean;
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${DAY_DROP_PREFIX}${date}`,
    data: { kind: "day", date } satisfies DropData,
  });
  return (
    <div
      ref={setNodeRef}
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.dayLabel !== undefined) onSelect();
      }}
      className={cn(
        "relative flex min-h-0 cursor-pointer flex-col gap-3xs overflow-clip border-r-[length:var(--size-timecell-border)] border-b-[length:var(--size-timecell-border)] border-solid border-timecell-border p-2xs",
        selected && "bg-fill-alternative",
        isOver && "outline-1 -outline-offset-1 outline-line-strong outline-solid",
      )}
    >
      <span
        data-day-label
        className={cn(
          "flex size-icon-xl shrink-0 items-center justify-center self-start rounded-full typo-label-1-tabular-regular",
          today ? "bg-primary-normal text-static-white" : outside ? "text-label-disable" : "text-label-normal",
        )}
      >
        {dateParts(date).date}
      </span>
      {children}
    </div>
  );
}

/** 칸 안 일정 한 줄. 끌어서 다른 날짜로, 누르면 Task Detail, 우클릭 Task Menu */
function MonthChip({ task, color }: { task: Task; color: string }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dragId("month", task.id),
    data: { task, from: "month" } satisfies DragData,
  });
  const pointer = useTaskPointer(task.id);
  // Task Detail·Task Menu가 떠 있으면 Focused 배경 (fill/alternative)
  const active = useTaskActive(task.id);
  const done = task.status === "completed";
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={pointer.onClick}
      onDoubleClick={pointer.onDoubleClick}
      onContextMenu={pointer.onContextMenu}
      onPointerDown={(e) => {
        pointer.onPointerDown(e);
        listeners?.onPointerDown?.(e);
      }}
      className={cn(
        "interaction flex h-[var(--size-month-chip-h)] min-w-0 shrink-0 cursor-grab touch-none items-center gap-2xs rounded-xs px-2xs outline-none",
        isDragging && "opacity-[var(--opacity-52)]",
        active && "bg-fill-alternative",
      )}
    >
      <span aria-hidden className="size-icon-2xs shrink-0 rounded-full" style={{ backgroundColor: color }} />
      {task.startTime && (
        <span className="shrink-0 typo-caption-1-tabular-regular text-label-alternative">{formatTime(task.startTime)}</span>
      )}
      <span
        className={cn(
          "min-w-0 flex-1 truncate typo-caption-1-tabular-regular",
          done ? "text-label-assistive line-through" : "text-label-normal",
        )}
      >
        {task.title}
      </span>
    </div>
  );
}
