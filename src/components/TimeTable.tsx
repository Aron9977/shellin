"use client";

import { useDndMonitor, useDraggable, useDroppable, type DragMoveEvent } from "@dnd-kit/core";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { blockLength, dragId, TIMEBLOCK_DROP_ID, usePointerPosition, type DragData, type DropData, type TimeSlot } from "@/lib/drag";
import {
  dateParts,
  durationMinutes,
  formatHour,
  fromMinutes,
  gridRange,
  monthOf,
  newBlockMinutes,
  rangeDates,
  SLOT_MINUTES,
  timeRangeLabel,
  TIMELINE_VIEWS,
  toMinutes,
  viewDays,
  yearPrefix,
  type TimelineView,
} from "@/lib/schedule";
import { fadeAmount } from "@/lib/scrollGlow";
import { useTaskActive, useTaskPointer } from "@/lib/task-actions";
import { DayLabel } from "./DayLabel";
import { MonthGrid } from "./MonthGrid";
import { PeriodPicker } from "./PeriodPicker";
import { TaskItem } from "./TaskItem";
import { TimeCell } from "./TimeCell";
import { Divider } from "./ui/Divider";
import { IconButton } from "./ui/IconButton";
import { elementAnchor, type PopoverAnchor } from "./ui/Popover";
import { ScrollBar } from "./ui/ScrollBar";
import { Select } from "./ui/Select";
import { SolidButton } from "./ui/SolidButton";

/**
 * Time Table (Figma: Time Table — Home 126:82382), 7일 뷰
 *   배경 background/normal, 라운드 radius/2xl
 *   Header: 월(Headline/Medium) · 이전/다음/오늘 · 보기("주" ▾) · 캘린더
 *   Day Header: Day Label 7개 (오늘은 State=Active, Today)
 *   All day: "종일"(Caption 2/Regular label/alternative) + Time Cell 7개
 *   Grid: Time Axis(06:00~02:00 라벨) + Day Column 7개 × Time Cell 22개(05:00~03:00)
 *     1시간 = --layout-hour-height, 15분 단위 Quarter Slot 4개 (PRD 5장)
 *   Timeblocks: 날짜·시작·종료가 모두 있는 일정. 열 = 날짜, 위치 = 시작 시각, 높이 = 길이
 *   Now: 현재 시각 선(primary/normal 22%) + 오늘 열 선 1.3px과 왼쪽 끝 점. 1분마다 갱신
 * 효과 (Figma 29:64406, 값은 component-values.css Time Table):
 *   패널 그림자 Shadow/Xlarge + 안쪽 흰 테두리(헤더 위에 그려 네 변 모두), 모서리 테두리 빛 3곳,
 *   헤더 안 은은한 빛, 헤더 아래 Shadow, 아래 66px 페이드
 *   스크롤 바(61%)는 GNB·투데이처럼 스크롤하는 동안만 나타난다. 헤더 아래 그림자·헤더 빛도 스크롤하는 동안만
 * variant 속성 (2026-12-04, PRD 6장): View = 3 Days | 5 Days | Week | Month → view
 *   3·5·7일: 열 수만 바뀐다 (weekStart부터 n일). Month: Day Header·종일·Grid 대신 Month Grid
 *   헤더 오른쪽: 보기 Select(Small, 너비 --size-view-select) + 캘린더 버튼(누르면 Period Picker)
 *   블록: 클릭·더블클릭 Task Detail, 우클릭 Task Menu (lib/task-actions)
 */
/** 스크롤을 멈춘 뒤 스크롤 바를 숨기기까지 (ms) — GNB·투데이와 같다 */
const SCROLLBAR_HIDE_DELAY = 800;
/** 스크롤을 멈춘 뒤 헤더 그림자·빛이 돌아가기 시작하기까지 (ms). 멈추자마자 돌아오게 짧게 */
const SCROLL_FX_HIDE_DELAY = 150;

/**
 * Grid 범위는 설정 > 화면 > 타임블록 표시 시간 범위를 따른다 (lib/schedule gridRange).
 * 기본(06-02): 맨 위 칸 05:00(06:00 라벨 위로 한 칸 더, Figma), 22칸, 라벨 06:00 ~ 02:00
 */
/** 처음 스크롤 위치(맨 위 칸에서 몇 분 아래). Figma Home 프레임 기준 */
const INITIAL_SCROLL_MINUTES = 86.4;

/** 시간표 위 위치: 1시간 = --layout-hour-height */
const hours = (minutes: number) => `calc(var(--layout-hour-height) * ${minutes / 60})`;

/** 맨 위 칸보다 이른 시각(기본 범위의 자정 이후 00:00~03:00)은 다음 날로 이어서 센다 */
function gridMinutes(time: string) {
  const m = toMinutes(time);
  return m < gridRange().start ? m + 24 * 60 : m;
}

function useNow(fixed?: string) {
  const [now, setNow] = useState(() => fixed ?? new Date().toTimeString().slice(0, 5));
  useEffect(() => {
    if (fixed) return;
    const id = setInterval(() => setNow(new Date().toTimeString().slice(0, 5)), 60_000);
    return () => clearInterval(id);
  }, [fixed]);
  return fixed ?? now;
}

type TimeTableProps = {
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

export function TimeTable({
  weekStart,
  view = "week",
  onViewChange,
  onPickDate,
  today,
  categories,
  tasks,
  now: fixedNow,
  onPrevWeek,
  onNextWeek,
  onResizeTask,
  onToday,
  selectedDate,
  onSelectDate,
  className,
}: TimeTableProps) {
  const month = view === "month";
  // 3·5·7일: 열 수. 월 보기는 Grid를 그리지 않는다
  const dates = rangeDates(weekStart, month ? 7 : viewDays(view, weekStart));
  const cols = dates.length;
  const colWidth = `calc(100% / ${cols})`;
  const colLeft = (i: number) => `calc(100% / ${cols} * ${i})`;
  const gridCols = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` };
  const todayIndex = month ? (monthOf(today) === monthOf(weekStart) ? 0 : -1) : dates.indexOf(today);
  // 캘린더 버튼 → Period Picker
  const [picker, setPicker] = useState<PopoverAnchor | null>(null);
  const now = useNow(fixedNow);
  const nowMinutes = gridMinutes(now);
  const colorOf = (id?: string) => {
    const c = categories.find((x) => x.id === id);
    return c ? `var(--${c.color})` : undefined;
  };
  const blocks = tasks.filter((t) => t.date && t.startTime && t.endTime && dates.includes(t.date));

  // 처음 열 때 스크롤 위치: Figma Home 프레임과 같게 06:26 (05:00에서 86분)이 맨 위에 오도록
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ percent: 100, position: 0, shadow: 0, atEnd: true });
  const [scrolling, setScrolling] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [fxOn, setFxOn] = useState(false);
  const fxTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScroll({
      percent: el.scrollHeight ? (el.clientHeight / el.scrollHeight) * 100 : 100,
      position: max > 0 ? (el.scrollTop / max) * 100 : 0,
      // 헤더 아래 Shadow: 맨 위면 0, 내용이 헤더 밑으로 올라간 만큼 점점 진해진다 (GNB 위 그림자와 같다)
      shadow: fadeAmount(el.scrollTop),
      atEnd: max <= 1 || el.scrollTop >= max - 1,
    });
  }, []);
  const handleScroll = () => {
    measure();
    setScrolling(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setScrolling(false), SCROLLBAR_HIDE_DELAY);
    setFxOn(true);
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setFxOn(false), SCROLL_FX_HIDE_DELAY);
  };
  useEffect(
    () => () => {
      clearTimeout(hideTimer.current);
      clearTimeout(fxTimer.current);
    },
    [],
  );
  // 헤더 그림자·빛: 스크롤하는 동안만 위치에 맞는 세기로 보이고, 멈추면 곧바로(SCROLL_FX_HIDE_DELAY 뒤) 사라진다
  const scrollFx = fxOn ? scroll.shadow : 0;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hour = parseFloat(getComputedStyle(el).getPropertyValue("--layout-hour-height"));
    el.scrollTop = (hour * INITIAL_SCROLL_MINUTES) / 60;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // 월 보기에서 돌아오면 Grid를 새로 그리므로 다시 맞춘다
  }, [measure, month]);

  // 드래그해 놓기 (PRD 5장): 일정을 Day Columns 위로 끌면, 놓일 자리(15분 단위)가 블록 크기의 테두리로 보인다.
  // 놓으면 그 날짜·시각으로 정해진다. 놓을 자리는 droppable data(slot)로 Home에 전한다
  //   시간표 블록: 잡은 곳을 유지한 채 15분 단위로 정한다 (가운데를 잡고 15분 내리면 15분만 내려간다)
  //   인박스·투데이 일정: 커서가 있는 15분 칸이 블록의 시작
  //   놓일 자리는 블록 크기 그대로(시작 시각부터 길이만큼) Time Cell Guide와 같은 진한 테두리로 보인다
  //   길이: 인박스·투데이 일정은 1시간(시간이 있으면 그 길이), 시간표 블록은 원래 길이
  // 길이를 조절 중인 블록의 열. 그 날짜 열만 1시간 칸을 15분씩 4칸으로 나눠 보여 준다
  const [resizingCol, setResizingCol] = useState<number | null>(null);
  const columnsRef = useRef<HTMLDivElement | null>(null);
  const blockRefs = useRef(new Map<string, HTMLElement>());
  const grabMinutes = useRef(0);
  const [drop, setDrop] = useState<(TimeSlot & DragData) | null>(null);
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: TIMEBLOCK_DROP_ID,
    data: { kind: "timeblock", slot: drop && { date: drop.date, start: drop.start } } satisfies DropData,
  });
  const pointer = usePointerPosition();
  const slotAt = (event: DragMoveEvent) => {
    const el = columnsRef.current;
    if (!el || event.over?.id !== TIMEBLOCK_DROP_ID) return null;
    const rect = el.getBoundingClientRect();
    const x = pointer.current.x - rect.left;
    const y = pointer.current.y - rect.top;
    const col = Math.min(cols - 1, Math.max(0, Math.floor((x / rect.width) * cols)));
    const task = (event.active.data.current as DragData | undefined)?.task;
    const length = task ? blockLength(task) : newBlockMinutes();
    const cursor = gridRange().start + (y / rect.height) * gridRange().rows * 60;
    const top = cursor - grabMinutes.current;
    const snapped = grabMinutes.current ? Math.round(top / SLOT_MINUTES) : Math.floor(top / SLOT_MINUTES);
    const last = gridRange().start + gridRange().rows * 60 - length;
    const start = Math.min(last, Math.max(gridRange().start, snapped * SLOT_MINUTES));
    return { date: dates[col], start: fromMinutes(start) };
  };
  useDndMonitor({
    onDragStart(event) {
      // 시간표 블록은 잡은 곳(블록 윗변에서 몇 분 아래)을 기억한다
      const data = event.active.data.current as DragData | undefined;
      const block = data?.from === "timeblock" ? blockRefs.current.get(data.task.id) : undefined;
      const grid = columnsRef.current?.getBoundingClientRect();
      const from = event.activatorEvent as PointerEvent | null;
      grabMinutes.current =
        block && grid && from ? ((from.clientY - block.getBoundingClientRect().top) / grid.height) * gridRange().rows * 60 : 0;
    },
    onDragMove(event) {
      const slot = slotAt(event);
      const data = event.active.data.current as DragData | undefined;
      setDrop((prev) =>
        !slot || !data
          ? null
          : prev && prev.date === slot.date && prev.start === slot.start
            ? prev
            : { ...slot, ...data },
      );
    },
    onDragEnd: () => setDrop(null),
    onDragCancel: () => setDrop(null),
  });
  const preview = isOver ? drop : null;
  const previewCol = preview ? dates.indexOf(preview.date) : -1;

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
              <IconButton variant="secondary" label={month ? "이전 달" : "이전"} icon="arrows-left" onClick={onPrevWeek} />
              <IconButton variant="secondary" label={month ? "다음 달" : "다음"} icon="arrows-right" onClick={onNextWeek} />
              {/* 보고 있는 주에 오늘이 있으면 누를 필요가 없어 Disable (투데이 패널의 "오늘"과 같다) */}
              <SolidButton disable={todayIndex >= 0} onClick={onToday}>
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
              label="기간 선택"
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
                selected={selectedDate ?? today}
                today={today}
                view={view}
                rangeStart={month ? `${monthOf(weekStart)}-01` : weekStart}
                rangeDays={viewDays(view, month ? `${monthOf(weekStart)}-01` : weekStart)}
                onSelect={(date) => onPickDate?.(date)}
                onViewChange={onViewChange}
                onClose={() => setPicker(null)}
              />
            )}
          </div>
        </div>

        {/* Day Header · 종일: 월 보기에서는 Month Grid가 요일을 그린다 */}
        {!month && (<>
        {/* Day Header */}
        <div className="flex">
          <div className="w-time-axis shrink-0" />
          <div className="grid flex-1" style={gridCols}>
            {dates.map((date, i) => {
              const p = dateParts(date);
              return (
                <div key={date} className="flex justify-center py-xs">
                  {/* 회색 박스(Active) = 투데이가 보는 날짜, "오늘" 배지 = 오늘. 누르면 투데이를 그 날짜로 */}
                  <DayLabel
                    state={date === selectedDate ? "active" : "default"}
                    today={i === todayIndex}
                    date={String(p.date)}
                    day={p.weekday}
                    onClick={() => onSelectDate?.(date)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Figma는 1px이지만 고해상도 화면에서 두 픽셀로 두껍게 보여, 아래 종일 선과 같은 0.5px로 */}
        <Divider className="h-half-hairline opacity-[var(--opacity-28)]" />

        {/* All day: 아래 0.5px 선 */}
        <div className="relative flex">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--size-half-hairline)] bg-line-alternative" />
          <div className="flex w-time-axis shrink-0 items-center justify-end pr-xs">
            <span className="typo-caption-2-regular text-label-alternative">종일</span>
          </div>
          <div className="grid flex-1" style={gridCols}>
            {dates.map((date) => (
              // Figma All day의 Time Cell은 테두리가 없다 (줄 아래 0.5px 선만)
              <TimeCell key={date} size="all-day" edges="none" />
            ))}
          </div>
        </div>
        </>)}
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

      {/* Grid */}
      {!month && (
      <div className="relative min-h-0 flex-1">
        <div ref={scrollRef} onScroll={handleScroll} className="h-full overflow-y-auto [scrollbar-width:none]">
          <div className="relative flex" style={{ height: hours(gridRange().rows * 60) }}>
            {/* Time Axis */}
            <div className="relative w-time-axis shrink-0">
              {gridRange().labels.map((hour) => (
                <span
                  key={hour}
                  className="absolute left-6 -translate-y-1/2 typo-caption-2-regular text-label-alternative"
                  style={{ top: hours(hour * 60 - gridRange().start) }}
                >
                  {formatHour(hour)}
                </span>
              ))}
            </div>

            {/* Day Columns */}
            {/* Figma Time Cell 테두리는 가운데 정렬 0.5px라 이웃 칸과 한 줄을 나눠 쓴다.
                칸마다 오른쪽·아래만 그리고 맨 왼쪽 선은 여기서 한 번 그려 두 줄로 겹치지 않게 한다 */}
            <div
              ref={(el) => {
                columnsRef.current = el;
                setDropRef(el);
              }}
              className="relative grid flex-1 border-l-[length:var(--size-timecell-border)] border-solid border-timecell-border"
              style={gridCols}
            >
              {dates.map((date) => (
                <div key={date} className="flex flex-col">
                  {Array.from({ length: gridRange().rows }, (_, r) => (
                    // Figma Home의 Time Cell은 Weekend=True(fill/alternative 16%)지만, 배경 없이 둔다 (사용자 요청)
                    <TimeCell key={r} edges="end" interactive />
                  ))}
                </div>
              ))}

              {/* 길이 조절 중: 그 날짜 열만 15분 구분선 (Time Cell Guide의 Quarter Slot 선과 같은 모양) */}
              {resizingCol !== null && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 flex flex-col"
                  style={{ left: colLeft(resizingCol), width: colWidth }}
                >
                  {Array.from({ length: gridRange().rows * 4 }, (_, q) => (
                    <div
                      key={q}
                      className={cn(
                        "min-h-0 w-full flex-1",
                        q % 4 !== 3 &&
                          "border-b-[length:var(--size-timecell-guide)] border-solid border-line-alternative opacity-[var(--opacity-35)]",
                      )}
                    />
                  ))}
                </div>
              )}

              {/* Timeblocks */}
              {blocks.map((task) => {
                const col = dates.indexOf(task.date!);
                const start = gridMinutes(task.startTime!);
                const length = durationMinutes(task.startTime!, task.endTime!);
                return (
                  <DraggableBlock
                    key={task.id}
                    task={task}
                    color={colorOf(task.categoryId)}
                    col={col}
                    cols={cols}
                    start={start}
                    length={length}
                    onResize={(end) => onResizeTask?.(task.id, end)}
                    onResizingChange={(on) => setResizingCol(on ? col : null)}
                    blockRef={(el) => {
                      if (el) blockRefs.current.set(task.id, el);
                      else blockRefs.current.delete(task.id);
                    }}
                  />
                );
              })}

              {/* 놓일 자리: 블록 크기 그대로(시작 시각부터 길이만큼) Time Cell Guide 모양.
                  진한 테두리(line/strong) + 15분마다 구분선(line/alternative 35%). 손에 든 블록은 커서를 자유롭게 따라간다 */}
              {preview && previewCol >= 0 && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute flex flex-col border-[length:var(--size-timecell-border)] border-solid border-line-strong"
                  style={{
                    left: colLeft(previewCol),
                    width: colWidth,
                    top: hours(gridMinutes(preview.start) - gridRange().start),
                    height: hours(blockLength(preview.task)),
                  }}
                >
                  {Array.from({ length: blockLength(preview.task) / SLOT_MINUTES }, (_, q) => (
                    <div
                      key={q}
                      className={cn(
                        "min-h-0 w-full flex-1",
                        q < blockLength(preview.task) / SLOT_MINUTES - 1 &&
                          "border-b-[length:var(--size-timecell-guide)] border-solid border-line-alternative opacity-[var(--opacity-35)]",
                      )}
                    />
                  ))}
                </div>
              )}

              {/* Now: 전체 선(primary 22%) + 오늘 열 선(primary 1.3px, 왼쪽 끝 채워진 점) */}
              <div className="pointer-events-none absolute inset-x-0" style={{ top: hours(nowMinutes - gridRange().start) }}>
                <span className="absolute inset-x-0 h-hairline bg-primary-normal opacity-[var(--opacity-22)]" />
                {todayIndex >= 0 && (
                  <span
                    className="absolute h-[var(--size-now-today-line)] bg-primary-normal"
                    style={{ left: colLeft(todayIndex), width: colWidth }}
                  >
                    <span className="absolute top-1/2 left-0 size-[var(--size-now-dot)] -translate-1/2 rounded-full bg-primary-normal" />
                  </span>
                )}
              </div>
            </div>

            {/* Now: 시각 라벨 */}
            <span
              className="pointer-events-none absolute left-6 -translate-y-1/2 bg-background-normal typo-caption-2-regular text-primary-normal"
              style={{ top: hours(nowMinutes - gridRange().start) }}
            >
              {now}
            </span>
          </div>
        </div>
        {/* 아래 페이드: 투명 → background/normal. 맨 아래까지 내리면 가릴 내용이 없어 사라진다 */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-[var(--size-timetable-bottom-fade-h)] bg-linear-to-b from-transparent to-background-normal",
            "transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
            scroll.atEnd ? "opacity-0" : "opacity-100",
          )}
        />
        {/* 스크롤 바 (61%): 스크롤하는 동안만 */}
        {scroll.percent < 100 && (
          <ScrollBar
            percent={scroll.percent}
            position={scroll.position}
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
              scrolling ? "opacity-[var(--opacity-61)]" : "opacity-0",
            )}
          />
        )}
      </div>
      )}

      {/* 왼쪽 아래 모서리 테두리 빛 */}
      <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 z-20 h-[var(--size-timetable-corner-bl-h)] w-[var(--size-timetable-corner-bl-w)] bg-[url(/assets/timetable-corner-bottom-left.svg)] bg-no-repeat" />
      {/* 패널 안쪽 흰 그림자(10%, 흐림 2): 헤더 위에 그려 네 변 모두 이어지게 (투데이와 같다) */}
      <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]" />
    </section>
  );
}

/**
 * 시간표 위 블록 하나 (PRD 5장).
 *   끌기: 다른 날짜·시각으로 옮긴다 (길이 유지). 끄는 동안 원래 자리는 비워 두고,
 *         손에는 Task Item Timeblock Pressed, 놓을 자리에는 미리보기 블록이 보인다.
 *   길이 조절: 아래 끝(space/xs 높이)을 끌면 15분 단위로 늘고 줄어든다. 최소 15분, 시간표 끝까지.
 *         조절하는 동안과 아래 끝에 마우스를 올렸을 때는 Figma Edge(아래 1px 선)가 보인다.
 */
function DraggableBlock({
  task,
  color,
  col,
  cols,
  start,
  length,
  onResize,
  onResizingChange,
  blockRef,
}: {
  task: Task;
  color?: string;
  /** 열(0~cols-1), 열 수, 시작(Grid 기준 분), 길이(분) */
  col: number;
  cols: number;
  start: number;
  length: number;
  onResize: (endTime: string) => void;
  /** 길이 조절을 시작하고 끝낼 때 (Time Table이 그 열에 15분 구분선을 보여 준다) */
  onResizingChange: (resizing: boolean) => void;
  blockRef: (el: HTMLElement | null) => void;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dragId("timeblock", task.id),
    data: { task, from: "timeblock" } satisfies DragData,
  });
  // 길이 조절 중인 길이(분). 놓을 때까지는 여기서만 바뀌고, 놓으면 onResize로 end_time을 저장한다
  const [resizing, setResizing] = useState<number | null>(null);
  const [edgeHover, setEdgeHover] = useState(false);
  const shown = resizing ?? length;
  // 클릭·더블클릭 → Task Detail, 우클릭 → Task Menu (lib/task-actions)
  const pointer = useTaskPointer(task.id);
  // Task Detail·Task Menu가 떠 있으면 Focused
  const active = useTaskActive(task.id);
  const end = fromMinutes(start + shown);

  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    // 블록 끌기(dnd-kit)로 넘어가지 않게 한다
    event.stopPropagation();
    event.preventDefault();
    const handle = event.currentTarget;
    // 포인터를 손잡이에 붙잡아 둔다: 블록이 15분씩 늘어나는 사이 커서가 블록 밖으로 나갔다 들어오며
    // 호버 표시·커서 모양이 켜졌다 꺼졌다 하는(깜박임) 것을 막는다
    handle.setPointerCapture(event.pointerId);
    const hourPx = parseFloat(getComputedStyle(handle).getPropertyValue("--layout-hour-height")) || 1;
    const fromY = event.clientY;
    const max = gridRange().start + gridRange().rows * 60 - start;
    let next = length;
    const move = (e: PointerEvent) => {
      const minutes = length + ((e.clientY - fromY) / hourPx) * 60;
      const snapped = Math.min(max, Math.max(SLOT_MINUTES, Math.round(minutes / SLOT_MINUTES) * SLOT_MINUTES));
      if (snapped === next) return;
      next = snapped;
      setResizing(next);
    };
    const up = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      // 저장과 조절 끝을 한 번에 그려, 놓는 순간 원래 길이로 한 번 돌아갔다 바뀌지 않게
      if (next !== length) onResize(fromMinutes(start + next));
      setResizing(null);
      onResizingChange(false);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
    setResizing(length);
    onResizingChange(true);
  };

  return (
    <div
      ref={(el) => {
        setNodeRef(el);
        blockRef(el);
      }}
      {...attributes}
      {...listeners}
      onPointerDown={(e) => {
        pointer.onPointerDown(e);
        listeners?.onPointerDown?.(e);
      }}
      onClick={pointer.onClick}
      onDoubleClick={pointer.onDoubleClick}
      onContextMenu={pointer.onContextMenu}
      // 옮기는 동안 원래 블록은 숨기지 않고 제자리에 Focused + 투명도 52%로 남긴다 (2026-12-03 요청). 다른 곳에 놓으면 그때 데이터가 바뀌어 옮겨진다
      className={cn(
        "absolute cursor-grab touch-none outline-none",
        resizing !== null && "z-10",
        isDragging && "opacity-[var(--opacity-52)]",
      )}
      style={{
        left: `calc(100% / ${cols} * ${col})`,
        width: `calc(100% / ${cols})`,
        top: hours(start - gridRange().start),
        height: hours(shown),
      }}
    >
      <TaskItem
        type="timeblock"
        interaction={isDragging || active ? "focused" : "default"}
        status={task.status}
        title={task.title}
        caption={timeRangeLabel(task.startTime ?? "", end)}
        favorite={task.isStarred}
        color={color}
        edge={resizing !== null || edgeHover}
      />
      {/* 아래 끝: 길이 조절 손잡이 */}
      <div
        aria-hidden
        onPointerDown={startResize}
        onPointerEnter={() => setEdgeHover(true)}
        onPointerLeave={() => setEdgeHover(false)}
        className="absolute inset-x-0 bottom-0 h-xs cursor-ns-resize"
      />
    </div>
  );
}
