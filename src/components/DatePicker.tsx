"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { dateParts } from "@/lib/schedule";
import { CalendarSmall } from "./CalendarSmall";
import { Icon } from "./ui/Icon";
import { Popover, elementAnchor, type PopoverAnchor } from "./ui/Popover";
import { ResourceActionArea } from "./ui/ResourceActionArea";
import { ResourceOutline } from "./ui/ResourceOutline";
import { TextButton } from "./ui/TextButton";

/**
 * Date Picker (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 날짜 하나를 고른다. 브라우저 기본 달력 대신 디자인 시스템 Calendar_Small(GNB 컨트롤 탭·Period Picker와 같은 미니 캘린더)를 쓴다.
 *   버튼: Select(Small)와 같은 모양 — 높이 control-md, 라운드 radius/lg, 테두리 Resource/Outline(열리면 Focus),
 *     글자 Label 1/Regular (값 label/normal, 비었으면 placeholder label/assistive), 오른쪽 Calendar 아이콘 14
 *   펼친 판: Popover(너비 --size-date-picker-w) 안 Calendar_Small. 파란 날짜 = 고른 날짜(비었으면 오늘), 기간 배경 없음
 *     아래 Resource/Action Area: 왼쪽 "지우기"(값이 있고 clearable일 때), 오른쪽 "오늘"
 *   날짜를 누르면 고르고 닫힌다. Esc·바깥 클릭으로 닫힌다. Task Detail 안에서 열어도 Task Detail은 닫히지 않는다(Popover 겹쳐 열기)
 */
type DatePickerProps = {
  /** "2026-10-22". 없으면 placeholder */
  value?: string;
  onChange?: (date: string | undefined) => void;
  /** 오늘 (Calendar_Small의 Number Button Active, "오늘" 버튼) */
  today: string;
  placeholder?: string;
  /** "지우기"로 값을 비울 수 있다 */
  clearable?: boolean;
  ariaLabel: string;
  className?: string;
};

/** "10월 22일 (목)", 다른 해면 앞에 연도 */
export function dateLabel(date: string, today: string): string {
  const d = dateParts(date);
  const year = d.year === dateParts(today).year ? "" : `${d.year}년 `;
  return `${year}${d.month}월 ${d.date}일 (${d.weekday})`;
}

export function DatePicker({ value, onChange, today, placeholder = "날짜 없음", clearable = true, ariaLabel, className }: DatePickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<PopoverAnchor | null>(null);
  const open = anchor !== null;
  const close = () => {
    setAnchor(null);
    triggerRef.current?.focus();
  };
  const pick = (date: string | undefined) => {
    onChange?.(date);
    close();
  };
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          const next = elementAnchor(e.currentTarget);
          setAnchor((a) => (a ? null : next));
        }}
        className={cn(
          "interaction relative flex h-control-md w-full cursor-pointer items-center gap-xs rounded-lg px-xs py-2xs text-left",
          className,
        )}
      >
        <ResourceOutline focus={open} />
        <span
          className={cn(
            "relative min-w-0 flex-1 truncate px-2xs typo-label-1-regular",
            value ? "text-label-normal" : "text-label-assistive",
          )}
        >
          {value ? dateLabel(value, today) : placeholder}
        </span>
        <span className="relative flex shrink-0 items-center justify-center p-3 text-label-normal">
          <Icon name="calendar" size={14} />
        </span>
      </button>
      {anchor && (
        <Popover anchor={anchor} placement="below" onClose={() => setAnchor(null)} ariaLabel={ariaLabel}>
          <div className="flex w-[var(--size-date-picker-w)] flex-col pt-2xs">
            {/* 기간 배경 없이 고른 날짜만: rangeStart = 고른 날짜, 0일 */}
            <CalendarSmall selectedDate={value ?? today} today={today} rangeStart={value ?? today} rangeDays={0} onSelectDate={(date) => pick(date)} />
            <ResourceActionArea
              className="mt-xs rounded-b-lg"
              leadingContent={
                clearable && value ? (
                  <TextButton variant="assistive" onClick={() => pick(undefined)}>
                    지우기
                  </TextButton>
                ) : undefined
              }
              trailingContent={
                <div className="flex w-full justify-end">
                  <TextButton variant="assistive" onClick={() => pick(today)}>
                    오늘
                  </TextButton>
                </div>
              }
            />
          </div>
        </Popover>
      )}
    </>
  );
}
