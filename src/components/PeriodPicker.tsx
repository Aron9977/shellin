"use client";

import { TIMELINE_VIEWS, type TimelineView } from "@/lib/schedule";
import { CalendarSmall } from "./CalendarSmall";
import { Popover, type PopoverAnchor } from "./ui/Popover";
import { Segment } from "./ui/Segment";
import { SegmentedControl } from "./ui/SegmentedControl";

/**
 * Period Picker (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 타임블록 헤더의 캘린더 버튼을 누르면 버튼 아래에 뜬다. 타임블록이 보여 줄 기간을 고른다.
 *   위: Segmented Control(Solid/Small) 보기 — 3일, 5일, 주, 월. 안쪽 space/sm
 *   아래: Calendar_Small(미니 캘린더, GNB 컨트롤 탭과 같은 컴포넌트). 파란 날짜 = 투데이 날짜, 회색 배경 = 지금 보이는 기간
 *   판: Popover (너비 --size-period-picker-w)
 * 날짜를 누르면 onSelectDate(그 날짜) → 투데이 날짜와 타임블록 기간이 그 날짜로 옮겨진다. 판은 열린 채로 둔다
 */
type PeriodPickerProps = {
  anchor: PopoverAnchor;
  /** 투데이 날짜 */
  selectedDate: string;
  today?: string;
  view: TimelineView;
  /** 지금 보이는 기간 (회색 배경) */
  rangeStart: string;
  rangeDays: number;
  onSelectDate?: (date: string) => void;
  onViewChange?: (view: TimelineView) => void;
  onClose?: () => void;
};

export function PeriodPicker({ anchor, selectedDate, today, view, rangeStart, rangeDays, onSelectDate, onViewChange, onClose }: PeriodPickerProps) {
  return (
    <Popover anchor={anchor} placement="below" onClose={onClose} ariaLabel="기간 선택">
      <div className="flex w-[var(--size-period-picker-w)] flex-col gap-2xs pt-sm pb-xs">
        <div className="px-sm">
          <SegmentedControl ariaLabel="보기" value={view} onChange={(v) => onViewChange?.(v)} className="w-full">
            {TIMELINE_VIEWS.map(([v, l]) => (
              <Segment key={v} value={v} label={l} />
            ))}
          </SegmentedControl>
        </div>
        <CalendarSmall selectedDate={selectedDate} today={today} rangeStart={rangeStart} rangeDays={rangeDays} onSelectDate={onSelectDate} />
      </div>
    </Popover>
  );
}
