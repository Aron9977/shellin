"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { addMonths, monthGrid, monthOf } from "@/lib/schedule";
import { CalendarDay } from "./CalendarDay";
import { IconButton } from "./ui/IconButton";

/**
 * Calendar (Figma: Calendar, 57:95669) — GNB 컨트롤 탭의 미니 캘린더
 * variant 속성: Variant = Default (하나뿐이라 prop 없음)
 * Figma 레이어
 *   Calendar: 왼쪽 space/xs, 오른쪽 space/2xs, 아래 0 (GNB Control의 인스턴스 값. 원본 컴포넌트는 좌우·아래 space/xs)
 *   Header: 위아래 space/xs, 왼쪽 space/2xs, 오른쪽 space/xs (인스턴스 값. 원본은 좌우 space/2xs)
 *     → 글자는 Calendar 왼쪽 끝에서 12, 화살표는 오른쪽 끝에서 12 Date("10월" label/normal + "2026" label/alternative, Label 1/Tabular - Bold, 간격 space/2xs)
 *           Controller: Icon Button Assistive 위·아래 화살표 2개, 간격 space/sm, 74%
 *   week(요일): 월~일, Label 1/Tabular - Regular, label/alternative, 위아래 space/2xs
 *   week(날짜) 6줄: 위아래 space/2xs, 칸마다 Calendar Day. 선택한 날짜가 든 줄은 Background(fill/alternative, radius/md)
 * 동작 (PRD 5장): 날짜를 누르면 onSelect → 투데이의 날짜와 타임블록의 주가 그 날짜로 옮겨진다.
 *   위·아래 화살표는 보는 달만 앞뒤로 옮긴다. 다른 달 날짜(Disable)를 누르면 그 달로 넘어가며 선택된다.
 */
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

type CalendarProps = {
  /** 선택한 날짜 "2026-10-22" */
  selected: string;
  onSelect?: (date: string) => void;
  className?: string;
};

export function Calendar({ selected, onSelect, className }: CalendarProps) {
  const [month, setMonth] = useState(monthOf(selected));
  // 바깥에서 선택한 날짜가 다른 달로 바뀌면 그 달을 보여 준다
  const [shownFor, setShownFor] = useState(selected);
  if (shownFor !== selected) {
    setShownFor(selected);
    if (monthOf(selected) !== month) setMonth(monthOf(selected));
  }

  const days = monthGrid(month);
  const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const [year, monthNumber] = month.split("-").map(Number);

  const select = (date: string) => {
    if (monthOf(date) !== month) setMonth(monthOf(date));
    onSelect?.(date);
  };

  return (
    <div className={cn("flex flex-col pr-2xs pl-xs", className)}>
      <div className="flex items-center justify-between py-xs pr-xs pl-2xs">
        <p className="flex items-center gap-2xs typo-label-1-tabular-bold" aria-live="polite">
          <span className="text-label-normal">{monthNumber}월</span>
          <span className="text-label-alternative">{year}</span>
        </p>
        <div className="flex items-center gap-sm opacity-[var(--opacity-74)]">
          <IconButton variant="assistive" label="이전 달" icon="arrows-up" onClick={() => setMonth(addMonths(month, -1))} />
          <IconButton variant="assistive" label="다음 달" icon="arrows-down" onClick={() => setMonth(addMonths(month, 1))} />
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
          {week.includes(selected) && (
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md bg-fill-alternative" />
          )}
          {week.map((date) => (
            <div key={date} className="flex flex-1 justify-center">
              <CalendarDay
                day={Number(date.slice(8))}
                state={date === selected ? "selected" : monthOf(date) === month ? "default" : "disable"}
                aria-label={date}
                onClick={() => select(date)}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
