"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Number as NumberLabel } from "./Number";

/**
 * Tab Menu (2026-12-14 결정. Figma에 아직 없음 → 코드 먼저, 모양은 디자인 시스템 규칙으로 정함)
 * 밑줄형 탭. GNB 컨트롤 탭의 현황 목록 페이지에서 `전체 / 인박스 / 투데이`를 고른다.
 * 위쪽 `컨트롤 / 인박스` 전환(Segmented Control, 알약 모양)과 구분되도록 배경 없이 밑줄만 쓴다.
 * variant 속성: Fill Width = True | False, Disable = True | False / 항목마다 Selected(= value와 같은 항목), Count(있을 때만)
 *
 *   <TabMenu
 *     ariaLabel="현황 목록 필터"
 *     value={filter}
 *     onChange={setFilter}
 *     items={[
 *       { value: "all", label: "전체", count: 12 },
 *       { value: "inbox", label: "인박스", count: 5 },
 *       { value: "today", label: "투데이", count: 7 },
 *     ]}
 *   />
 *
 * 구조 → 코드
 *   Tab Menu(높이 control-md 32, 항목 사이 space/md) > Tab(Label + Number) … + Indicator
 *   Tab: Selected = Label 1/Bold · label/normal, 아니면 Label 1/Regular · label/alternative
 *     Count가 있으면 Label 오른쪽에 Number (Label과 space/2xs. Number는 Label 1/Tabular - Regular, label/alternative 그대로)
 *     Interaction: 항목 전체, 라운드 radius/md (다른 버튼과 같은 interaction 레이어).
 *       Fill Width=False면 좌우 space/xs 바깥까지(항목 사이 space/md의 절반이라 옆 항목과 겹치지 않는다)
 *   Indicator: 선택 항목 아래 밑줄 하나. 두께 space/3xs(2), label/normal, 너비 = 선택 항목 너비.
 *     하나로 그려 탭을 바꾸면 옆으로 미끄러진다 (--duration-segment, --ease-segment. Segmented Control과 같은 값)
 *   탭 줄 전체 아래의 선(line/alternative)은 그리지 않는다. 필요하면 쓰는 곳이 아래에 Divider를 둔다
 *   Fill Width=True: 줄 너비를 채우고 항목이 같은 너비로 나뉜다 (Label은 가운데)
 *   Disable=True: 글자 label/disable, 밑줄 label/disable, 누를 수 없음
 * 키보드: ← → 로 옆 항목(끝에서 반대쪽 끝으로), Home · End 로 처음 · 끝. 옮기면 바로 그 항목이 선택된다
 */
export type TabMenuItem<T extends string = string> = {
  value: T;
  /** 항목 글자 */
  label: ReactNode;
  /** 라벨 옆 개수 (Number). 주지 않으면 없다 */
  count?: number;
};

type TabMenuProps<T extends string> = {
  /** 스크린리더용 그룹 이름 (화면에 보이지 않음) */
  ariaLabel: string;
  value: T;
  onChange: (value: T) => void;
  items: TabMenuItem<T>[];
  /** 줄 너비를 채우고 항목을 같은 너비로 나눈다. 기본은 내용 너비 */
  fillWidth?: boolean;
  /** 글자 label/disable, 누를 수 없음 */
  disable?: boolean;
  /** 놓는 자리의 바깥 여백만 */
  className?: string;
};

export function TabMenu<T extends string>({
  ariaLabel,
  value,
  onChange,
  items,
  fillWidth = false,
  disable = false,
  className,
}: TabMenuProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  // Indicator 자리: 선택 항목의 왼쪽 위치와 너비 (항목 너비가 글자마다 달라 잰다)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      setIndicator((prev) => {
        if (!tab) return null;
        // offsetWidth는 정수로 반올림돼 글자 너비와 어긋난다 → 화면 좌표의 차이로 잰다
        const [listRect, tabRect] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
        const next = { left: tabRect.left - listRect.left, width: tabRect.width };
        return prev && prev.left === next.left && prev.width === next.width ? prev : next;
      });
    };
    measure();
    // 선택이 바뀌면 굵기가 달라져 항목 너비가 바뀐다. 줄 너비(Fill Width)·글자·개수가 바뀔 때도 다시 잰다
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.querySelectorAll('[role="tab"]').forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [value, items, fillWidth]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disable || items.length === 0) return;
    const index = items.findIndex((item) => item.value === value);
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index >= last ? 0 : index + 1
        : event.key === "ArrowLeft"
          ? index <= 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next === -1) return;
    event.preventDefault();
    if (next !== index) onChange(items[next].value);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  // 선택된 값이 items에 없으면 첫 항목이 Tab 키로 들어오는 자리다
  const hasSelected = items.some((item) => item.value === value);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      aria-disabled={disable || undefined}
      onKeyDown={onKeyDown}
      className={cn("relative h-control-md items-stretch gap-md", fillWidth ? "flex w-full" : "inline-flex", className)}
    >
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected || (!hasSelected && index === 0) ? 0 : -1}
            disabled={disable}
            onClick={() => onChange(item.value)}
            className={cn(
              "interaction flex min-w-0 items-center justify-center gap-2xs whitespace-nowrap rounded-md",
              fillWidth ? "flex-1" : "shrink-0 [--interaction-inset:0_calc(-1*var(--space-xs))]",
              disable && "cursor-not-allowed",
            )}
          >
            <span
              className={cn(
                "relative truncate transition-colors duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
                selected ? "typo-label-1-bold" : "typo-label-1-regular",
                disable ? "text-label-disable" : selected ? "text-label-normal" : "text-label-alternative",
              )}
            >
              {item.label}
            </span>
            {item.count !== undefined && <NumberLabel className="relative">{item.count}</NumberLabel>}
          </button>
        );
      })}
      {/* Indicator: 선택 항목 아래 밑줄. 하나로 그려 탭 사이를 미끄러진다. 자리를 잰 뒤에 그려서 처음에는 움직이지 않는다 */}
      {indicator && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-0 left-0 h-3xs",
            "transition-[transform,width] duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
            disable ? "bg-label-disable" : "bg-label-normal",
          )}
          style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
        />
      )}
    </div>
  );
}
