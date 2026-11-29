"use client";

import { useEffect, useRef, useState } from "react";
import type { Category, Task } from "@/data/sample";
import { dateParts, durationMinutes, toMinutes, weekDates } from "@/lib/schedule";
import { DayLabel } from "./DayLabel";
import { TaskItem } from "./TaskItem";
import { TimeCell } from "./TimeCell";
import { Divider } from "./ui/Divider";
import { Icon } from "./ui/Icon";
import { IconButton } from "./ui/IconButton";
import { ScrollBar } from "./ui/ScrollBar";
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
 *   Now: 현재 시각 선(primary/normal). 1분마다 갱신
 * Figma의 그라데이션·그림자는 장식이라 넣지 않았다.
 */

/** Grid 맨 위 칸의 시각. Figma처럼 06:00 라벨 위로 한 칸(05:00)이 더 있다 */
const GRID_START = 5 * 60;
const GRID_ROWS = 22;
/** 처음 스크롤 위치(05:00에서 몇 분 아래). Figma Home 프레임 기준 */
const INITIAL_SCROLL_MINUTES = 86.4;
/** 라벨이 붙는 시각: 06:00 ~ 02:00 */
const LABELS = Array.from({ length: GRID_ROWS - 1 }, (_, i) => `${String((6 + i) % 24).padStart(2, "0")}:00`);

/** 시간표 위 위치: 1시간 = --layout-hour-height */
const hours = (minutes: number) => `calc(var(--layout-hour-height) * ${minutes / 60})`;

/** 자정 이후(00:00~03:00)는 다음 날로 이어서 센다 */
function gridMinutes(time: string) {
  const m = toMinutes(time);
  return m < GRID_START ? m + 24 * 60 : m;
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
  /** 주의 첫날(월요일) "2026-10-19" */
  weekStart: string;
  today: string;
  categories: Category[];
  /** 이 주의 일정 */
  tasks: Task[];
  /** 현재 시각을 고정할 때 (미리보기용). 없으면 실제 시각을 1분마다 갱신 */
  now?: string;
  onPrevWeek?: () => void;
  onNextWeek?: () => void;
  onToday?: () => void;
  className?: string;
};

export function TimeTable({
  weekStart,
  today,
  categories,
  tasks,
  now: fixedNow,
  onPrevWeek,
  onNextWeek,
  onToday,
  className,
}: TimeTableProps) {
  const dates = weekDates(weekStart);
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
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hour = parseFloat(getComputedStyle(el).getPropertyValue("--layout-hour-height"));
    el.scrollTop = (hour * INITIAL_SCROLL_MINUTES) / 60;
  }, []);

  return (
    <section
      className={["relative flex h-full min-w-0 flex-1 flex-col overflow-clip rounded-2xl bg-background-normal", className].join(" ")}
    >
      {/* Header */}
      <header className="flex flex-col">
        <div className="flex items-center justify-between pt-sm pr-sm pb-2xs pl-md">
          <div className="flex items-center gap-xs">
            <h2 className="typo-headline-medium text-label-strong">{dateParts(weekStart).month}월</h2>
            <div className="flex items-center gap-2xs">
              <IconButton variant="secondary" label="이전 주" icon={<Icon name="chevron-left" />} onClick={onPrevWeek} />
              <IconButton variant="secondary" label="다음 주" icon={<Icon name="chevron-right" />} onClick={onNextWeek} />
              <SolidButton onClick={onToday}>오늘</SolidButton>
            </div>
          </div>
          <div className="flex items-center gap-2xs">
            <SolidButton rightIcon={<Icon name="mini-arrow-down" />}>주</SolidButton>
            <IconButton variant="secondary" label="날짜 선택" icon={<Icon name="calendar" />} />
          </div>
        </div>

        {/* Day Header */}
        <div className="flex">
          <div className="w-time-axis shrink-0" />
          <div className="grid flex-1 grid-cols-7">
            {dates.map((date, i) => {
              const p = dateParts(date);
              return (
                <div key={date} className="flex justify-center py-xs">
                  <DayLabel
                    state={i === todayIndex ? "active" : "default"}
                    today={i === todayIndex}
                    date={String(p.date)}
                    day={p.weekday}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <Divider />

        {/* All day */}
        <div className="flex">
          <div className="flex w-time-axis shrink-0 items-center justify-center">
            <span className="typo-caption-2-regular text-label-alternative">종일</span>
          </div>
          <div className="grid flex-1 grid-cols-7">
            {dates.map((date) => (
              <TimeCell key={date} size="all-day" />
            ))}
          </div>
        </div>
      </header>

      {/* Grid */}
      <div className="relative min-h-0 flex-1">
        <div ref={scrollRef} className="h-full overflow-y-auto [scrollbar-width:none]">
          <div className="relative flex" style={{ height: hours(GRID_ROWS * 60) }}>
            {/* Time Axis */}
            <div className="relative w-time-axis shrink-0">
              {LABELS.map((label, i) => (
                <span
                  key={label}
                  className="absolute left-6 -translate-y-1/2 typo-caption-2-regular text-label-alternative"
                  style={{ top: hours((i + 1) * 60) }}
                >
                  {label}
                </span>
              ))}
            </div>

            {/* Day Columns */}
            <div className="relative grid flex-1 grid-cols-7">
              {dates.map((date) => (
                <div key={date} className="flex flex-col">
                  {Array.from({ length: GRID_ROWS }, (_, r) => (
                    // Figma Home의 Time Cell은 모두 Weekend=True로 놓여 있다
                    <TimeCell key={r} weekend />
                  ))}
                </div>
              ))}

              {/* Timeblocks */}
              {blocks.map((task) => {
                const col = dates.indexOf(task.date!);
                const start = gridMinutes(task.startTime!);
                const length = durationMinutes(task.startTime!, task.endTime!);
                return (
                  <div
                    key={task.id}
                    className="absolute"
                    style={{
                      left: `calc(100% / 7 * ${col})`,
                      width: "calc(100% / 7)",
                      top: hours(start - GRID_START),
                      height: hours(length),
                    }}
                  >
                    <TaskItem
                      type="timeblock"
                      status={task.status}
                      title={task.title}
                      caption={`${task.startTime}–${task.endTime}`}
                      favorite={task.isStarred}
                      color={colorOf(task.categoryId)}
                    />
                  </div>
                );
              })}

              {/* Now: 전체 선(primary 22%) + 오늘 열 선(primary) */}
              <div className="pointer-events-none absolute inset-x-0" style={{ top: hours(nowMinutes - GRID_START) }}>
                <span className="absolute inset-x-0 h-hairline bg-primary-normal opacity-[var(--opacity-22)]" />
                {todayIndex >= 0 && (
                  <span
                    className="absolute h-hairline bg-primary-normal"
                    style={{ left: `calc(100% / 7 * ${todayIndex})`, width: "calc(100% / 7)" }}
                  />
                )}
              </div>
            </div>

            {/* Now: 시각 라벨 */}
            <span
              className="pointer-events-none absolute left-6 -translate-y-1/2 bg-background-normal typo-caption-2-regular text-primary-normal"
              style={{ top: hours(nowMinutes - GRID_START) }}
            >
              {now}
            </span>
          </div>
        </div>
        <ScrollBar percent="50%" className="absolute inset-y-0 right-0 opacity-[var(--opacity-61)]" />
      </div>
    </section>
  );
}
