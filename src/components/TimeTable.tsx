"use client";

import { useDndMonitor, useDraggable, useDroppable, type DragMoveEvent } from "@dnd-kit/core";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { blockLength, dragId, TIMEBLOCK_DROP_ID, usePointerPosition, type DragData, type DropData, type TimeSlot } from "@/lib/drag";
import {
  dateParts,
  durationMinutes,
  formatHour,
  fromMinutes,
  gridRange,
  newBlockMinutes,
  rangeDates,
  SLOT_MINUTES,
  timeRangeLabel,
  toMinutes,
  viewDays,
  type TimelineView,
} from "@/lib/schedule";
import { fadeAmount } from "@/lib/scrollGlow";
import { useTaskActions, useTaskActive, useTaskPointer } from "@/lib/task-actions";
import { DayLabel } from "./DayLabel";
import { TaskItem } from "./TaskItem";
import { TimeCell } from "./TimeCell";
import { Divider } from "./ui/Divider";
import { dismissedPopover, elementAnchor } from "./ui/Popover";
import { ScrollBar } from "./ui/ScrollBar";

/**
 * Time Table (Figma: Time Table 29:64406의 Day Header · All day · Grid), 3일·5일·7일 시간표
 * 구조: Day Header(리소스 Day Label) + All day(리소스 Time Cell) + Grid(Time Cell, Task Item Timeblock, Scroll Bar)
 * 바깥 틀과 헤더(월 · 이전/다음/오늘 · 보기 · 캘린더)는 Timeblock Panel이 그린다 (2026-12-09에 나눔). 월 보기는 Month Grid
 *   Day Header: Day Label n개 (오늘은 Today 배지, 투데이가 보는 날짜는 State=Active)
 *   All day: "종일"(Caption 2/Regular label/alternative) + Time Cell n개
 *   Grid: Time Axis(06:00~02:00 라벨) + Day Column n개 × Time Cell 22개(05:00~03:00)
 *     1시간 = --layout-hour-height, 15분 단위 Quarter Slot 4개 (PRD 5장)
 *   Timeblocks: 날짜·시작·종료가 모두 있는 일정. 열 = 날짜, 위치 = 시작 시각, 높이 = 길이
 *   Now: 현재 시각 선(primary/normal 22%) + 오늘 열 선 1.3px과 왼쪽 끝 점. 1분마다 갱신
 *   아래 66px 페이드, 스크롤 바(61%)는 GNB·투데이처럼 스크롤하는 동안만 나타난다
 * variant 속성 (PRD 6장): View = 3 Days | 5 Days | Week → view (열 수만 바뀐다. weekStart부터 n일)
 *   블록: 클릭·더블클릭 Task Detail, 우클릭 Task Menu (lib/task-actions)
 * 코드 전용 props (Timeblock Panel과 잇는 자리):
 *   headSlot: Day Header·종일 줄을 그릴 자리. Timeblock Panel이 자기 헤더 안의 자리를 넘겨, 헤더 배경·빛이 이 줄까지 이어진다.
 *     넘기지 않으면 Grid 바로 위에 그린다 (혼자 볼 때)
 *   onScrollFxChange: 스크롤하는 동안 헤더 그림자·빛의 세기(0~1)를 알린다. 멈추면 곧바로 0
 */
/** 스크롤을 멈춘 뒤 헤더 그림자·빛이 돌아가기 시작하기까지 (ms). 멈추자마자 돌아오게 짧게 */
const SCROLL_FX_HIDE_DELAY = 150;

/**
 * Grid 범위는 설정 > 화면 > 타임블록 표시 시간 범위를 따른다 (lib/schedule gridRange).
 * 기본(06-02): 맨 위 칸 05:00(06:00 라벨 위로 한 칸 더, Figma), 22칸, 라벨 06:00 ~ 02:00
 */
/** 처음 스크롤 위치(맨 위 칸에서 몇 분 아래). Figma Home 프레임 기준 */
const INITIAL_SCROLL_MINUTES = 86.4;
/** 시간표에 끌어 놓을 때 시작 시각의 단위(분). 정각에만 놓인다 (2026-12-15 요청, 이전 15분). 길이 조절은 15분 그대로 */
const MOVE_MINUTES = 60;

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


/** Time Table의 보기: 3일 · 5일 · 주 (월은 Month Grid) */
export type TimeTableView = Exclude<TimelineView, "month">;

type TimeTableProps = {
  /** 보이는 기간의 첫날 "2026-10-19" (주 보기는 월요일) */
  weekStart: string;
  /** 보기 (기본 주) */
  view?: TimeTableView;
  today: string;
  categories: Category[];
  /** 이 기간의 일정 */
  tasks: Task[];
  /** 현재 시각을 고정할 때 (미리보기용). 없으면 실제 시각을 1분마다 갱신 */
  now?: string;
  /** 블록 아래 끝을 끌어 길이를 바꿨을 때 (새 종료 시각 "HH:MM", 15분 단위) */
  onResizeTask?: (id: string, endTime: string) => void;
  /** 투데이 패널이 보고 있는 날짜. 요일 헤더의 Active(회색 박스) */
  selectedDate?: string;
  /** 요일 헤더의 날짜를 눌렀을 때 */
  onSelectDate?: (date: string) => void;
  /** Figma "All day" — 종일 줄을 보일지 (기본 꺼짐, 2026-12-10: 종일 일정의 조건이 정해지기 전이라 제품에서는 숨긴다) */
  allDay?: boolean;
  /** Day Header·종일 줄을 그릴 자리 (Timeblock Panel의 헤더 안). 넘기지 않으면 Grid 바로 위 */
  headSlot?: HTMLElement | null;
  /** 스크롤하는 동안 헤더 그림자·빛의 세기(0~1). 멈추면 0 */
  onScrollFxChange?: (amount: number) => void;
};

export function TimeTable({
  weekStart,
  view = "week",
  today,
  categories,
  tasks,
  now: fixedNow,
  onResizeTask,
  selectedDate,
  onSelectDate,
  allDay = false,
  headSlot,
  onScrollFxChange,
}: TimeTableProps) {
  // 3·5·7일: 열 수
  const dates = rangeDates(weekStart, viewDays(view, weekStart));
  const cols = dates.length;
  const colWidth = `calc(100% / ${cols})`;
  const colLeft = (i: number) => `calc(100% / ${cols} * ${i})`;
  // 열은 Time Cell 최소 너비(40) 아래로 줄지 않는다. 패널이 더 좁아지면 오른쪽 열부터 잘려 보인다 (2026-12-14)
  const gridCols = { gridTemplateColumns: `repeat(${cols}, minmax(var(--size-time-cell-min-w), 1fr))` };
  const todayIndex = dates.indexOf(today);
  const now = useNow(fixedNow);
  const nowMinutes = gridMinutes(now);
  const colorOf = (id?: string) => {
    const c = categories.find((x) => x.id === id);
    return c ? `var(--${c.color})` : undefined;
  };
  const blocks = tasks.filter((t) => t.date && t.startTime && t.endTime && dates.includes(t.date));

  // 처음 열 때 스크롤 위치: Figma Home 프레임과 같게 06:26 (05:00에서 86분)이 맨 위에 오도록
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ shadow: 0, atEnd: true });
  const [fxOn, setFxOn] = useState(false);
  const fxTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScroll({
      // 헤더 아래 Shadow: 맨 위면 0, 내용이 헤더 밑으로 올라간 만큼 점점 진해진다 (GNB 위 그림자와 같다)
      shadow: fadeAmount(el.scrollTop),
      atEnd: max <= 1 || el.scrollTop >= max - 1,
    });
  }, []);
  const handleScroll = () => {
    measure();
    setFxOn(true);
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setFxOn(false), SCROLL_FX_HIDE_DELAY);
  };
  useEffect(() => () => clearTimeout(fxTimer.current), []);
  // 헤더 그림자·빛: 스크롤하는 동안만 위치에 맞는 세기로 보이고, 멈추면 곧바로(SCROLL_FX_HIDE_DELAY 뒤) 사라진다
  const scrollFx = fxOn ? scroll.shadow : 0;
  // Timeblock Panel이 헤더 그림자·빛을 그린다. 이 시간표가 사라지면(월 보기로) 0으로 돌려놓는다
  useEffect(() => {
    onScrollFxChange?.(scrollFx);
  }, [scrollFx, onScrollFxChange]);
  useEffect(() => () => onScrollFxChange?.(0), [onScrollFxChange]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hour = parseFloat(getComputedStyle(el).getPropertyValue("--layout-hour-height"));
    el.scrollTop = (hour * INITIAL_SCROLL_MINUTES) / 60;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  // 드래그해 놓기 (PRD 5장): 일정을 Day Columns 위로 끌면, 놓일 자리(1시간 단위, 2026-12-15. 이전 15분)가 블록 크기의 테두리로 보인다.
  // 놓으면 그 날짜·시각으로 정해진다. 놓을 자리는 droppable data(slot)로 Home에 전한다
  //   시간표 블록: 잡은 곳을 유지한 채 1시간 단위로 정한다 (시작이 정각에 놓인다)
  //   인박스·투데이 일정: 커서가 있는 한 시간 칸이 블록의 시작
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
    const snapped = grabMinutes.current ? Math.round(top / MOVE_MINUTES) : Math.floor(top / MOVE_MINUTES);
    const last = gridRange().start + gridRange().rows * 60 - length;
    const start = Math.min(last, Math.max(gridRange().start, snapped * MOVE_MINUTES));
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
  // 칸을 눌러 일정 만들기: 그 시각부터 기본 일정 길이(설정)만큼. 시간표 끝을 넘지 않는다
  const actions = useTaskActions();
  const pressAt = useRef<number | null>(null);
  const createAt = (date: string, start: number, cell: HTMLElement) => {
    const end = Math.min(start + newBlockMinutes(), gridRange().start + gridRange().rows * 60);
    actions?.openCreate({ date, startTime: fromMinutes(start), endTime: fromMinutes(end) }, elementAnchor(cell));
  };
  // 놓일 자리(끄는 중) 또는 만들고 있는 일정의 자리(Task Detail Mode=Create가 떠 있는 동안)를 같은 테두리로 보여 준다
  const creating = actions?.creating;
  // unit: 테두리 안 구분선 간격. 끌어 놓을 때와 칸을 눌러 만들 때 모두 1시간(놓을 자리가 1시간 단위, 2026-12-15)
  const guide: { date: string; start: number; length: number; unit: number } | null =
    isOver && drop
      ? { date: drop.date, start: gridMinutes(drop.start), length: blockLength(drop.task), unit: MOVE_MINUTES }
      : creating?.date && creating.startTime && creating.endTime
        ? {
            date: creating.date,
            start: gridMinutes(creating.startTime),
            length: gridMinutes(creating.endTime) - gridMinutes(creating.startTime),
            unit: 60,
          }
        : null;
  const guideCol = guide ? dates.indexOf(guide.date) : -1;

  const head = (
    <>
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
        {/* 요일 줄과 시간표 사이 선: 너무 옅어 진하게 (2026-12-10 요청, Opacity 28 → 52) */}
        <Divider opacity={52} className="h-half-hairline" />

        {/* All day: 아래 0.5px 선 (allDay를 켰을 때만) */}
        {allDay && (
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
        )}
    </>
  );

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Day Header · 종일: Timeblock Panel 안에서는 패널 헤더 자리(headSlot)에, 혼자일 때는 Grid 바로 위에 */}
      {headSlot === undefined ? <div className="flex flex-col">{head}</div> : headSlot && createPortal(head, headSlot)}

      {/* Grid */}
      <div className="relative min-h-0 flex-1">
        {/* 가로로 넘친 열(최소 너비)은 스크롤하지 않고 자른다 */}
        <div ref={scrollRef} onScroll={handleScroll} className="h-full overflow-x-hidden overflow-y-auto [scrollbar-width:none]">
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
                <div
                  key={date}
                  className="flex flex-col"
                  onPointerDown={(e) => {
                    pressAt.current = e.timeStamp;
                  }}
                >
                  {Array.from({ length: gridRange().rows }, (_, r) => (
                    // Figma Home의 Time Cell은 Weekend=True(fill/alternative 16%)지만, 배경 없이 둔다 (사용자 요청)
                    // 칸을 누르면 그 시각부터 기본 일정 길이만큼의 일정을 만드는 Task Detail이 옆에 뜬다 (2026-12-10)
                    // 팝업이 떠 있을 때 누르면 팝업만 닫히고, 한 번 더 눌러야 만든다 (2026-12-15)
                    <TimeCell
                      key={r}
                      edges="end"
                      interactive
                      ariaLabel={`${date} ${fromMinutes(gridRange().start + r * 60)}에 일정 추가`}
                      onClick={(e) => {
                        const press = pressAt.current;
                        pressAt.current = null;
                        if (dismissedPopover(press)) return;
                        createAt(date, gridRange().start + r * 60, e.currentTarget);
                      }}
                    />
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
              {guide && guideCol >= 0 && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute flex flex-col border-[length:var(--size-timecell-border)] border-solid border-line-strong"
                  style={{
                    left: colLeft(guideCol),
                    width: colWidth,
                    top: hours(guide.start - gridRange().start),
                    height: hours(guide.length),
                  }}
                >
                  {Array.from({ length: Math.ceil(guide.length / guide.unit) }, (_, q) => (
                    <div
                      key={q}
                      // 마지막 칸은 남은 길이만큼 (예: 1시간 30분이면 1시간 + 30분)
                      style={{ flexGrow: Math.min(guide.unit, guide.length - q * guide.unit) }}
                      className={cn(
                        "min-h-0 w-full basis-0",
                        q < Math.ceil(guide.length / guide.unit) - 1 &&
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
        <ScrollBar target={scrollRef} />
      </div>
    </div>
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
      // 첫 사용 안내 시간 조정 단계의 대상
      data-onboarding="timeblock"
      data-task-id={task.id}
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
        // 손잡이의 click은 블록의 click(Task Detail 열기)으로 올려 보내지 않는다: 길이를 조절하고 놓아도 팝업이 뜨지 않는다 (2026-12-15)
        onClick={(e) => e.stopPropagation()}
        onPointerEnter={() => setEdgeHover(true)}
        onPointerLeave={() => setEdgeHover(false)}
        className="absolute inset-x-0 bottom-0 h-xs cursor-ns-resize"
      />
    </div>
  );
}