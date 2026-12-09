"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { DAY_DROP_PREFIX, dragId, type DragData, type DropData } from "@/lib/drag";
import { dateParts, formatTime, monthGrid, monthOf } from "@/lib/schedule";
import { useTaskActive, useTaskPointer } from "@/lib/task-actions";
import { MonthCell } from "./MonthCell";
import { TaskItem } from "./TaskItem";

/**
 * Month Grid (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전) — 타임블록 월 뷰
 *   Weekday: 월~일, Caption 2/Regular label/alternative, 가운데, 위아래 space/xs
 *   날짜 칸 6줄 × 7칸: 리소스 Month Cell. 테두리 Time Cell과 같은 0.5px(timecell-border), 안쪽 space/2xs
 *     칸 묶음의 바깥 모서리는 radius/lg(12) (2026-12-09). 바깥 테두리는 묶음이, 칸 사이 선은 칸의 오른쪽·아래 테두리가 그린다
 *     날짜: Number Button (2026-12-09, 미니 캘린더 Calendar_Small과 같은 컴포넌트·같은 뜻).
 *       오늘 Active(회색 칸), 투데이 날짜(선택) Selected(파란 칸 + 빛 번짐), 다른 달 Disable(흐린 글자)
 *     투데이 날짜(선택)는 칸 배경도 fill/alternative
 *     일정 줄: Task Item Type=Month (높이 --size-month-chip-h): 카테고리 색 점(size-icon-2xs) + 시작 시각 + 제목, Caption 1/Tabular - Regular.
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
};

export function MonthGrid({ month: monthProp, today, selectedDate, tasks, categories, onSelectDate }: MonthGridProps) {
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
    <div className="flex h-full min-h-0 flex-col">
      <div className="grid grid-cols-7">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-xs text-center typo-caption-2-regular text-label-alternative">
            {d}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6 overflow-clip rounded-lg border-[length:var(--size-timecell-border)] border-solid border-timecell-border">
        {days.map((date, index) => {
          const items = tasksOn(date);
          return (
            <DroppableCell
              key={date}
              date={date}
              outside={monthOf(date) !== month}
              today={date === today}
              selected={date === selectedDate}
              lastColumn={index % 7 === 6}
              lastRow={index >= days.length - 7}
              corner={CORNER_CLASS[index === 0 ? 0 : index === 6 ? 1 : index === days.length - 7 ? 2 : index === days.length - 1 ? 3 : 4]}
              onSelect={() => onSelectDate?.(date)}
            >
              {items.slice(0, MAX_CHIPS).map((task) => (
                <DraggableItem key={task.id} task={task} color={colorOf(task.categoryId)} />
              ))}
              {items.length > MAX_CHIPS && (
                <span className="px-2xs typo-caption-1-tabular-regular text-label-alternative">+{items.length - MAX_CHIPS}</span>
              )}
            </DroppableCell>
          );
        })}
      </div>
    </div>
  );
}

/** 네 모서리 칸(왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래)은 바깥 라운드(radius/lg)를 따라간다. 나머지는 없음 */
const CORNER_CLASS = ["rounded-tl-lg", "rounded-tr-lg", "rounded-bl-lg", "rounded-br-lg", undefined] as const;

/** 날짜 칸(Month Cell)에 놓을 자리를 연결한다. 칸 사이 선도 여기서 정한다 */
function DroppableCell({
  date,
  outside,
  today,
  selected,
  lastColumn,
  lastRow,
  corner,
  onSelect,
  children,
}: {
  date: string;
  outside: boolean;
  today: boolean;
  selected: boolean;
  /** 맨 오른쪽 칸·맨 아랫줄은 바깥 테두리와 겹치지 않게 자기 테두리를 그리지 않는다 */
  lastColumn: boolean;
  lastRow: boolean;
  /** 네 모서리 칸의 라운드 (바깥 radius/lg를 따라가 Drop Target 선이 잘리지 않게) */
  corner?: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${DAY_DROP_PREFIX}${date}`,
    data: { kind: "day", date } satisfies DropData,
  });
  return (
    <MonthCell
      ref={setNodeRef}
      label={dateParts(date).date}
      variant={isOver ? "drop-target" : "default"}
      active={today}
      selected={selected}
      disable={outside}
      onSelect={onSelect}
      className={cn(
        "border-solid border-timecell-border",
        !lastColumn && "border-r-[length:var(--size-timecell-border)]",
        !lastRow && "border-b-[length:var(--size-timecell-border)]",
        corner,
      )}
    >
      {children}
    </MonthCell>
  );
}

/**
 * 일정 줄(Task Item Type=Month)에 끌기·누르기를 연결한다. 끌어서 다른 날짜·투데이·인박스로, 누르면 Task Detail, 우클릭 Task Menu.
 * 시간표 블록과 같다: 끄는 동안 원래 일정은 제자리에 Focused + 투명도 52%로 남는다
 */
function DraggableItem({ task, color }: { task: Task; color: string }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dragId("month", task.id),
    data: { task, from: "month" } satisfies DragData,
  });
  const pointer = useTaskPointer(task.id);
  // Task Detail·Task Menu가 떠 있으면 Focused
  const active = useTaskActive(task.id);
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
        "flex min-w-0 shrink-0 cursor-grab touch-none flex-col outline-none",
        isDragging && "opacity-[var(--opacity-52)]",
      )}
    >
      <TaskItem
        type="month"
        interaction={isDragging || active ? "focused" : "default"}
        status={task.status}
        title={task.title}
        caption={task.startTime ? formatTime(task.startTime) : undefined}
        color={color}
      />
    </div>
  );
}
