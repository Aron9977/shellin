"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { IconName } from "./Icon";
import { ResourceTabMenu, type TabMenuSize } from "./ResourceTabMenu";

/**
 * Tab Menu (Figma Components Library 33762:17581, 2026-12-15 가져와 우리 토큰으로 바꿈. 이전 코드 먼저 버전은 2026-12-14)
 * 밑줄형 탭. GNB 컨트롤 탭의 현황 목록 페이지에서 `전체 / 인박스 / 투데이`를 고른다.
 * variant 속성: Resize = Hug | Fill, Size = Small | Medium | Large, Horizontal Padding = True | False, Divider = True | False, Disable
 *   항목마다 Resource/Tab Menu (Active = value와 같은 항목, Disabled, Leading · Trailing Icon)
 *
 *   <TabMenu ariaLabel="일정 구분" size="small" value={filter} onChange={setFilter}
 *     items={[{ value: "all", label: "전체" }, { value: "inbox", label: "인박스" }]} />
 *
 * 구조 → 코드
 *   Tab Menu > Container(높이 Size별) > Content(Tab…) + Indicator + Divider
 *   높이: Small 40(--size-tab-menu-sm), Medium 48(control-xl), Large 56(--size-tab-menu-lg)
 *   Resize=Hug: 탭이 내용 너비. 탭 사이 Small space/xl 24, Medium·Large 40(--space-tab-menu-gap-lg)
 *   Resize=Fill: 줄 너비를 채우고 탭이 같은 너비로 나뉜다 (탭 사이 간격 없음, 글자는 가운데)
 *   Horizontal Padding=True: 좌우 space/lg
 *   Divider=True(Figma 기본): 줄 전체 아래 1px line/normal. 쓰는 곳에 이미 선이 있으면 False로 끈다
 *   Indicator: 선택 탭의 Container 아래 2px(space/3xs) 밑줄, label/strong (Disable이면 fill/alternative).
 *     하나로 그려 탭을 바꾸면 옆으로 미끄러진다 (--duration-segment, --ease-segment. Segmented Control과 같은 값)
 *   Disable=True: 모든 탭이 Disabled
 * 뺀 것: Trailing의 Icon Button(쓰는 곳 없음), Gradient Left·Right(탭이 넘쳐 옆으로 밀 때의 가장자리 흐림. 넘치는 곳 없음)
 * 키보드: ← → 로 옆 탭(끝에서 반대쪽 끝으로), Home · End 로 처음 · 끝. 옮기면 바로 그 탭이 선택된다
 */
export type TabMenuItem<T extends string = string> = {
  value: T;
  /** 탭 글자 */
  label: ReactNode;
  /** Figma Leading Icon */
  leadingIcon?: IconName;
  /** Figma Trailing Icon */
  trailingIcon?: IconName;
};

type TabMenuProps<T extends string> = {
  /** 스크린리더용 그룹 이름 (화면에 보이지 않음) */
  ariaLabel: string;
  value: T;
  onChange: (value: T) => void;
  items: TabMenuItem<T>[];
  /** Figma Size. 기본 Large(Figma 기본값) */
  size?: TabMenuSize;
  /** Figma Resize: hug = 내용 너비, fill = 줄을 채우고 탭을 같은 너비로 */
  resize?: "hug" | "fill";
  /** Figma Horizontal Padding: 좌우 space/lg */
  horizontalPadding?: boolean;
  /** Figma Divider: 줄 전체 아래 선 */
  divider?: boolean;
  /** 모든 탭을 누를 수 없음 */
  disable?: boolean;
};

const HEIGHT: Record<TabMenuSize, string> = {
  small: "h-[var(--size-tab-menu-sm)]",
  medium: "h-control-xl",
  large: "h-[var(--size-tab-menu-lg)]",
};
const GAP: Record<TabMenuSize, string> = {
  small: "gap-xl",
  medium: "gap-[var(--space-tab-menu-gap-lg)]",
  large: "gap-[var(--space-tab-menu-gap-lg)]",
};

export function TabMenu<T extends string>({
  ariaLabel,
  value,
  onChange,
  items,
  size = "large",
  resize = "hug",
  horizontalPadding = false,
  divider = true,
  disable = false,
}: TabMenuProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  // Indicator 자리: 선택 탭 Container의 왼쪽 위치와 너비 (글자마다 너비가 달라 잰다)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const fill = resize === "fill";

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"] [data-tab-container]');
      setIndicator((prev) => {
        if (!tab) return null;
        // offsetWidth는 정수로 반올림돼 글자 너비와 어긋난다 → 화면 좌표의 차이로 잰다
        const [listRect, tabRect] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
        const next = { left: tabRect.left - listRect.left, width: tabRect.width };
        return prev && prev.left === next.left && prev.width === next.width ? prev : next;
      });
    };
    measure();
    // 줄 너비(Fill)·글자·크기가 바뀔 때도 다시 잰다
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.querySelectorAll("[data-tab-container]").forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [value, items, size, resize, horizontalPadding]);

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

  // 선택된 값이 items에 없으면 첫 탭이 Tab 키로 들어오는 자리다
  const hasSelected = items.some((item) => item.value === value);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      aria-disabled={disable || undefined}
      onKeyDown={onKeyDown}
      className={cn(
        "relative flex items-stretch",
        HEIGHT[size],
        fill ? "w-full" : cn("w-fit", GAP[size]),
        horizontalPadding && "px-lg",
      )}
    >
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <ResourceTabMenu
            key={item.value}
            label={item.label}
            leadingIcon={item.leadingIcon}
            trailingIcon={item.trailingIcon}
            size={size}
            active={selected}
            disable={disable}
            fill={fill}
            indicator={false}
            tabIndex={selected || (!hasSelected && index === 0) ? 0 : -1}
            onClick={() => onChange(item.value)}
          />
        );
      })}
      {divider && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-hairline bg-line-normal" />}
      {/* Indicator: 선택 탭 아래 밑줄. 하나로 그려 탭 사이를 미끄러진다. 자리를 잰 뒤에 그려서 처음에는 움직이지 않는다 */}
      {indicator && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-0 left-0 h-3xs",
            "transition-[transform,width] duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
            disable ? "bg-fill-alternative" : "bg-label-strong",
          )}
          style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
        />
      )}
    </div>
  );
}
