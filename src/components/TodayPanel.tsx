"use client";

import type { Category, Task } from "@/data/sample";
import { dateParts } from "@/lib/schedule";
import { TaskList } from "./TaskList";
import { Icon } from "./ui/Icon";
import { IconButton } from "./ui/IconButton";
import { ScrollBar } from "./ui/ScrollBar";
import { SolidButton } from "./ui/SolidButton";

/**
 * Today Panel (Figma: Today Panel — Home 126:82381)
 *   배경 background/normal, 라운드 radius/2xl
 *   Header: 날짜(Headline/Medium label/strong) + "오늘"(Label 1/Regular label/alternative) · 이전/다음/오늘 버튼
 *     안쪽 space/sm (왼쪽 space/md), 날짜와 "오늘" 사이 space/6, 버튼 사이 space/2xs
 *   보고 있는 날짜가 오늘이면 "오늘" 버튼은 Disable
 * Figma의 그라데이션·그림자는 장식이라 넣지 않았다.
 */
type TodayPanelProps = {
  /** 보고 있는 날짜 "2026-10-22" */
  date: string;
  /** 오늘 날짜 */
  today: string;
  categories: Category[];
  /** 그 날짜의 일정 (date가 있는 일정) */
  tasks: Task[];
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  className?: string;
};

export function TodayPanel({ date, today, categories, tasks, onPrev, onNext, onToday, className }: TodayPanelProps) {
  const { month, date: day } = dateParts(date);
  const isToday = date === today;

  return (
    <section
      className={["relative flex h-full w-today shrink-0 flex-col overflow-clip rounded-2xl bg-background-normal", className].join(" ")}
    >
      <header className="flex items-center justify-between py-sm pr-sm pl-md">
        <div className="flex items-center gap-6">
          <h2 className="typo-headline-medium text-label-strong">
            {month}월 {day}일
          </h2>
          {isToday && <span className="typo-label-1-regular text-label-alternative">오늘</span>}
        </div>
        <div className="flex items-center gap-2xs">
          <IconButton variant="secondary" label="이전 날" icon={<Icon name="chevron-left" />} onClick={onPrev} />
          <IconButton variant="secondary" label="다음 날" icon={<Icon name="chevron-right" />} onClick={onNext} />
          <SolidButton disable={isToday} onClick={onToday}>
            오늘
          </SolidButton>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className="h-full overflow-y-auto [scrollbar-width:none]">
          <TaskList categories={categories} tasks={tasks} />
        </div>
        <ScrollBar percent="75%" className="absolute inset-y-0 right-0 opacity-[var(--opacity-61)]" />
      </div>
    </section>
  );
}
