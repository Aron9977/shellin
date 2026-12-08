"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { addDays, addMonths, monthGrid, monthOf } from "@/lib/schedule";
import { NumberButton } from "./ui/NumberButton";
import { IconButton } from "./ui/IconButton";

/**
 * Calendar_Small (Figma: Calendar_Small, 57:95669, 이전 이름 Calendar) — GNB 컨트롤 탭의 미니 캘린더
 * variant 속성: Variant = Default (하나뿐이라 prop 없음)
 * Figma 레이어
 *   Calendar_Small: 왼쪽 space/xs, 오른쪽 space/2xs, 아래 0 (GNB Control의 인스턴스 값. 원본 컴포넌트는 좌우·아래 space/xs)
 *   Header: 사방 space/xs (원본은 좌우 space/2xs, 인스턴스는 왼쪽 space/2xs → 사용자 요청으로 왼쪽도 space/xs)
 *     → 글자는 Calendar_Small 왼쪽 끝에서 16, 화살표는 오른쪽 끝에서 12 Date("2026년 10월", 모두 label/normal, Label 1/Tabular - Regular. 2026-12-08 사용자 요청)
 *           Controller: Icon Button Assistive 위·아래 화살표 2개, 간격 space/sm, 74%
 *   week(요일): 월~일, Label 1/Tabular - Regular, label/alternative, 위아래 space/2xs
 *   week(날짜) 6줄: 위아래 space/2xs, 칸마다 Number Button (Calendar_Small/Resource/Number Button)
 *     선택(파란색, Number Button Selected=True) = 투데이가 보는 날짜
 *     오늘(Number Button Active=True) = 항상 표시. 오늘을 선택하면 Selected가 우선
 *     다른 달 날짜 = Number Button Disable=True (선택한 날짜·오늘이면 Disable을 끈다)
 *     Background(fill/alternative, radius/md) = 타임블록이 보여 주는 기간. 기간이 7일이 아니면(3·5일) 그 칸만큼만 덮고,
 *     줄을 넘으면 줄마다 나눠 그린다. 둘은 따로 움직일 수 있다 (기본은 기간이 선택한 날짜를 따라간다)
 * 동작 (PRD 5장): 날짜를 누르면 onSelectDate → 투데이의 날짜와 타임블록의 주가 그 날짜로 옮겨진다.
 *   위·아래 화살표는 보는 달만 앞뒤로 옮긴다. 다른 달 날짜(Disable)를 누르면 그 달로 넘어가며 선택된다.
 */
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

type CalendarSmallProps = {
  /** 선택한 날짜 "2026-10-22" (투데이 날짜) */
  selectedDate: string;
  /** 오늘 날짜. Number Button Active=True로 늘 표시한다 */
  today?: string;
  /** 회색 배경으로 보여 줄 기간의 시작일 (타임블록). 없으면 선택한 날짜가 든 주 */
  rangeStart?: string;
  /** 기간 일수. 기본 7 */
  rangeDays?: number;
  onSelectDate?: (date: string) => void;
  className?: string;
};

export function CalendarSmall({ selectedDate: selected, today, rangeStart, rangeDays = 7, onSelectDate, className }: CalendarSmallProps) {
  const [month, setMonth] = useState(monthOf(selected));
  // 바깥에서 선택한 날짜가 다른 달로 바뀌면 그 달을 보여 준다
  const [shownFor, setShownFor] = useState(selected);
  if (shownFor !== selected) {
    setShownFor(selected);
    if (monthOf(selected) !== month) setMonth(monthOf(selected));
  }

  const days = monthGrid(month);
  const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const range = new Set(
    Array.from({ length: rangeDays }, (_, i) => addDays(rangeStart ?? days.find((d) => d === selected) ?? selected, i)),
  );
  if (!rangeStart) {
    // 기간을 주지 않으면 선택한 날짜가 든 줄 전체
    range.clear();
    weeks.find((week) => week.includes(selected))?.forEach((d) => range.add(d));
  }
  const [year, monthNumber] = month.split("-").map(Number);

  const select = (date: string) => {
    if (monthOf(date) !== month) setMonth(monthOf(date));
    onSelectDate?.(date);
  };

  return (
    <div className={cn("flex flex-col pr-2xs pl-xs", className)}>
      <div className="flex items-center justify-between p-xs">
        <p className="flex items-center typo-label-1-tabular-regular" aria-live="polite">
          <span className="text-label-normal">
            {year}년 {monthNumber}월
          </span>
        </p>
        <div className="flex items-center gap-sm opacity-[var(--opacity-74)]">
          <IconButton variant="assistive" ariaLabel="이전 달" icon="arrows-up" onClick={() => setMonth(addMonths(month, -1))} />
          <IconButton variant="assistive" ariaLabel="다음 달" icon="arrows-down" onClick={() => setMonth(addMonths(month, 1))} />
        </div>
      </div>

      <div className="flex items-center py-2xs" aria-hidden>
        {WEEKDAYS.map((day) => (
          <span key={day} className="flex-1 text-center typo-label-1-tabular-regular text-label-alternative">
            {day}
          </span>
        ))}
      </div>

      {weeks.map((week) => (
        <div key={week[0]} className="relative flex items-center rounded-md py-2xs">
          {(() => {
            // 이 줄에서 기간에 드는 칸만 덮는다
            const first = week.findIndex((d) => range.has(d));
            if (first < 0) return null;
            const count = week.filter((d) => range.has(d)).length;
            return (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 rounded-md bg-fill-alternative"
                style={{ left: `calc(100% / 7 * ${first})`, width: `calc(100% / 7 * ${count})` }}
              />
            );
          })()}
          {week.map((date) => (
            <div key={date} className="flex flex-1 justify-center">
              <NumberButton
                selected={date === selected}
                active={date === today}
                disable={monthOf(date) !== month && date !== selected && date !== today}
                role="button"
                tabIndex={0}
                aria-pressed={date === selected}
                aria-current={date === today ? "date" : undefined}
                aria-label={date}
                onClick={() => select(date)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select(date);
                  }
                }}
              >
                {Number(date.slice(8))}
              </NumberButton>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
