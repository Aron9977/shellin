"use client";

import { useState } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { dateParts, monthOf, rangeDates, TIMELINE_VIEWS, viewDays, yearPrefix, type TimelineView } from "@/lib/schedule";
import { MonthGrid } from "./MonthGrid";
import { PeriodPicker } from "./PeriodPicker";
import { TimeTable } from "./TimeTable";
import { IconButton } from "./ui/IconButton";
import { elementAnchor, type PopoverAnchor } from "./ui/Popover";
import { Select } from "./ui/Select";
import { SolidButton } from "./ui/SolidButton";

/**
 * Timeblock Panel (2026-12-09, 이전 Time Table의 바깥 틀. Figma: Time Table — Home 126:82382)
 * 홈 화면 맨 오른쪽 영역. 헤더 아래에 보기에 따라 Time Table(3일·5일·주) 또는 Month Grid(월)를 품는다.
 * 구조: Header(월 · 이전/다음/오늘 · 보기 Select · 캘린더 버튼 → Period Picker) + Time Table | Month Grid
 *   배경 background/normal, 라운드 radius/2xl
 *   Header: 월(Headline/Medium) · 이전/다음/오늘 · 보기("주" ▾) · 캘린더
 *   Time Table의 Day Header·종일 줄은 이 헤더 안(headSlot)에 그려진다. 헤더 배경·빛이 그 줄까지 이어지기 때문이다
 * 효과 (Figma 29:64406, 값은 component-values.css Time Table):
 *   패널 그림자 Shadow/Xlarge + 안쪽 흰 테두리(헤더 위에 그려 네 변 모두), 모서리 테두리 빛 3곳,
 *   헤더 안 은은한 빛, 헤더 아래 Shadow (둘은 Time Table을 스크롤하는 동안만. Time Table이 onScrollFxChange로 세기를 알린다)
 * variant 속성 (2026-12-04, PRD 6장): View = 3 Days | 5 Days | Week | Month → view
 *   3·5·7일: Time Table (열 수만 바뀐다). Month: Month Grid
 *   헤더 오른쪽: 보기 Select(Small, 너비 --size-view-select) + 캘린더 버튼(누르면 Period Picker)
 */
type TimeblockPanelProps = {
  /** 보이는 기간의 첫날 "2026-10-19" (주 보기는 월요일, 월 보기는 그 달 아무 날) */
  weekStart: string;
  /** 보기 (기본 주) */
  view?: TimelineView;
  onViewChange?: (view: TimelineView) => void;
  /** Period Picker에서 날짜를 골랐을 때 (투데이 날짜와 기간을 그 날짜로) */
  onPickDate?: (date: string) => void;
  today: string;
  categories: Category[];
  /** 이 주의 일정 */
  tasks: Task[];
  /** 현재 시각을 고정할 때 (미리보기용). 없으면 실제 시각을 1분마다 갱신 */
  now?: string;
  onPrevWeek?: () => void;
  onNextWeek?: () => void;
  onToday?: () => void;
  /** 블록 아래 끝을 끌어 길이를 바꿨을 때 (새 종료 시각 "HH:MM", 15분 단위) */
  onResizeTask?: (id: string, endTime: string) => void;
  /** 투데이 패널이 보고 있는 날짜. 요일 헤더의 Active(회색 박스) */
  selectedDate?: string;
  /** 요일 헤더의 날짜를 눌렀을 때 */
  onSelectDate?: (date: string) => void;
  className?: string;
};

export function TimeblockPanel({
  weekStart,
  view = "week",
  onViewChange,
  onPickDate,
  today,
  categories,
  tasks,
  now,
  onPrevWeek,
  onNextWeek,
  onResizeTask,
  onToday,
  selectedDate,
  onSelectDate,
  className,
}: TimeblockPanelProps) {
  const month = view === "month";
  // "오늘" 버튼: 보고 있는 기간(월 보기는 그 달)에 오늘이 있으면 누를 필요가 없다
  const showsToday = month ? monthOf(today) === monthOf(weekStart) : rangeDates(weekStart, viewDays(view, weekStart)).includes(today);
  // 캘린더 버튼 → Period Picker. 회색 기간은 지금 보이는 기간(월 보기는 그 달 1일부터)
  const [picker, setPicker] = useState<PopoverAnchor | null>(null);
  const rangeStart = month ? `${monthOf(weekStart)}-01` : weekStart;
  // Time Table의 Day Header·종일 줄이 그려질 자리 (헤더 안). 헤더 배경과 모서리 빛이 그 줄 뒤까지 이어진다
  const [headSlot, setHeadSlot] = useState<HTMLElement | null>(null);
  // 헤더 그림자·빛의 세기(0~1). Time Table을 스크롤하는 동안만 0보다 크다
  const [scrollFx, setScrollFx] = useState(0);

  return (
    <section
      className={cn("relative isolate flex h-full min-w-0 flex-1 flex-col overflow-clip rounded-2xl bg-background-normal shadow-xlarge", className)}
    >
      {/* Header: 배경 background/normal, 헤더 모양으로 잘림. Grid 위(z-20) */}
      <header className="relative z-20 isolate flex flex-col bg-background-normal">
        {/* 헤더 빛들은 이 층 안에서만 잘린다. 헤더 자체는 자르지 않아 보기 Select의 목록이 헤더 아래로 펼쳐진다 (2026-12-04) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
          {/* Header > Gradient: 은은한 빛 (글자 뒤). 가로 가운데, 너비는 패널을 따라 늘어난다.
              스크롤하는 동안만 그림자와 함께 16%까지 진해지고, 멈추면 다시 사라진다 */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 -z-10 h-[var(--size-timetable-glow-h)] w-[var(--size-timetable-glow-w)] -translate-x-1/2 rounded-full bg-background-elevated blur-[var(--blur-timetable-glow)] transition-opacity duration-[var(--duration-timetable-scroll-fx)] motion-reduce:transition-none"
            style={{ top: "var(--space-timetable-glow-top)", opacity: `calc(var(--opacity-16) * ${scrollFx})` }}
          />
          {/* Header > Gradient 1·2: 왼쪽 위·오른쪽 위 모서리 테두리 빛 */}
          <span aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-[var(--size-timetable-corner-tl-h)] w-[var(--size-timetable-corner-tl-w)] bg-[url(/assets/timetable-corner-top-left.svg)] bg-no-repeat" />
          <span aria-hidden className="pointer-events-none absolute top-0 right-0 -z-10 h-[var(--size-timetable-corner-tr-h)] w-[var(--size-timetable-corner-tr-w)] bg-[url(/assets/timetable-corner-top-right.svg)] bg-no-repeat" />
        </div>
        <div className="flex items-center justify-between pt-sm pr-sm pb-2xs pl-md">
          <div className="flex items-center gap-xs">
            <h2 className="typo-headline-medium text-label-strong">
              {yearPrefix(weekStart, today)}
              {dateParts(weekStart).month}월
            </h2>
            <div className="flex items-center gap-2xs">
              <IconButton variant="secondary" ariaLabel={month ? "이전 달" : "이전"} icon="arrows-left" onClick={onPrevWeek} />
              <IconButton variant="secondary" ariaLabel={month ? "다음 달" : "다음"} icon="arrows-right" onClick={onNextWeek} />
              {/* 보고 있는 주에 오늘이 있으면 누를 필요가 없어 Disable (투데이 패널의 "오늘"과 같다) */}
              <SolidButton disable={showsToday} onClick={onToday}>
                오늘
              </SolidButton>
            </div>
          </div>
          <div className="flex items-center gap-2xs">
            {/* 보기: Select(Small) + Menu (2026-12-04, 디자인 시스템 컴포넌트로) */}
            <div className="w-[var(--size-view-select)]">
              <Select
                size="small"
                ariaLabel="보기"
                options={TIMELINE_VIEWS.map(([value, label]) => ({ value, label }))}
                value={view}
                onChange={(v) => onViewChange?.(v as TimelineView)}
              />
            </div>
            <IconButton
              variant="secondary"
              ariaLabel="기간 선택"
              icon="calendar"
              aria-haspopup="dialog"
              aria-expanded={picker !== null}
              onClick={(e) => {
                const anchor = elementAnchor(e.currentTarget);
                setPicker((open) => (open ? null : anchor));
              }}
            />
            {picker && (
              <PeriodPicker
                anchor={picker}
                selectedDate={selectedDate ?? today}
                today={today}
                view={view}
                rangeStart={rangeStart}
                rangeDays={viewDays(view, rangeStart)}
                onSelectDate={(date) => onPickDate?.(date)}
                onViewChange={onViewChange}
                onClose={() => setPicker(null)}
              />
            )}
          </div>
        </div>

        {/* Time Table > Day Header · 종일이 그려지는 자리. 월 보기에서는 Month Grid가 요일을 그린다 */}
        {!month && <div ref={setHeadSlot} className="contents" />}
      </header>

      {/* Shadow: 헤더 아래 어두운 흐린 타원. Grid 위, 헤더 아래. 스크롤하는 동안만 (맨 위면 0) */}
      <span
        aria-hidden
        className="pointer-events-none absolute z-10 h-[var(--size-timetable-shadow-h)] w-[calc(100%-var(--space-timetable-shadow-left))] rounded-full bg-background-alternative blur-[var(--blur-timetable-shadow)] transition-opacity duration-[var(--duration-timetable-scroll-fx)] motion-reduce:transition-none"
        // Figma 88%가 끝 값. 맨 위거나 스크롤을 멈췄으면 0
        style={{
          left: "var(--space-timetable-shadow-left)",
          top: "var(--space-timetable-shadow-top)",
          opacity: `calc(var(--opacity-88) * ${scrollFx})`,
        }}
      />

      {/* 월 보기: Month Grid (2026-12-04) */}
      {month && (
        <div className="relative min-h-0 flex-1 px-sm pb-sm">
          <MonthGrid
            month={weekStart}
            today={today}
            selectedDate={selectedDate}
            tasks={tasks}
            categories={categories}
            onSelectDate={onSelectDate}
          />
        </div>
      )}

      {/* 3일·5일·주 보기: Time Table. Day Header·종일은 위 헤더 자리에, Grid는 여기에 그린다 */}
      {view !== "month" && (
        <TimeTable
          weekStart={weekStart}
          view={view}
          today={today}
          categories={categories}
          tasks={tasks}
          now={now}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onResizeTask={onResizeTask}
          headSlot={headSlot}
          onScrollFxChange={setScrollFx}
        />
      )}

      {/* 왼쪽 아래 모서리 테두리 빛 */}
      <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 z-20 h-[var(--size-timetable-corner-bl-h)] w-[var(--size-timetable-corner-bl-w)] bg-[url(/assets/timetable-corner-bottom-left.svg)] bg-no-repeat" />
      {/* 패널 안쪽 흰 그림자(10%, 흐림 2): 헤더 위에 그려 네 변 모두 이어지게 (투데이와 같다) */}
      <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]" />
    </section>
  );
}
