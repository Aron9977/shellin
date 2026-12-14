"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { ResourceActionArea } from "./ResourceActionArea";
import { ResourceContent, type ResourceContentVerticalPadding } from "./ResourceContent";
import { ScrollBar } from "./ScrollBar";

/**
 * Menu (Figma: Menu, 363:82266)
 * 선택할 수 있는 항목을 늘어놓는 목록. Select를 열었을 때 아래에 나오는 목록이기도 하다.
 * variant 속성 → props
 *   Variant = Normal → variant (Radio·Checkbox는 Figma에서 아직 빈 시안이라 만들지 않았다)
 *   Cell Padding = 8px | 12px → cellPadding (리소스 Content의 Vertical Padding. 12px는 2026-12-09 추가, Figma Menu에는 8px만)
 *   Search Tab · Action Area → searchTab · actionArea
 *   Scroll Bar는 prop이 아니다 (2026-12-09): 목록이 넘치면 Scroll Bar가 알아서 나온다 (넘치지 않으면 그리지 않는다)
 * Figma 레이어
 *   바깥: 너비 320(최소 140), 위아래 space/xs
 *   Container: background/elevated, 테두리 line/normal 1px, 라운드 radius/lg(Figma는 radius/sm, 2026-12-04 요청으로 12), 그림자 Shadow/Large, 최대 높이 400,
 *     Search Tab이 있으면 최소 높이 200 (검색 결과가 없어도 줄어들지 않는다, 2026-12-09)
 *     Search Tab: 아래 테두리 line/neutral(2026-12-10 요청: line/normal이 너무 밝아 한 단계 낮춤). 안은 Menu가 직접 그리는 검색칸(아래 SearchTab): 돋보기 아이콘 + 글자만, 테두리·배경 상자 없음
 *       (2026-12-10: 이전에는 TextField의 코드 전용 outlined=False로 그렸다. TextField에서 그 옵션을 빼면서 Menu로 옮겼다. 모양은 그대로)
 *     Container: 좌우 space/sm(Figma는 space/lg, 2026-12-03 요청으로 12), 위아래 space/xs / Contents: 간격 space/2xs, Resource/Content 목록
 *     Scroll Bar: 오른쪽 끝 Scroll Bar 인스턴스 → 코드의 ScrollBar (늘 넣어 두고, 넘칠 때만 스크롤하면 보인다)
 *   Menu Action Area: 리소스 Action Area. Container 안 맨 아래에 놓이고(목록이 그 위 남는 높이를 쓴다) 아래 모서리가 상자를 따라 둥글다 (2026-12-10: 이전에는 상자 밖 아래에 붙어 있었다)
 *     안은 슬롯 두 개(Leading·Trailing Content): 쓰는 곳에서 원하는 액션을 넣는다. Figma 기본은 Text Button + Solid Button
 * 키보드: ↑↓로 항목 이동, Enter·Space로 고르기, Esc로 닫기(onClose), Home/End로 처음/끝
 */
export type MenuVariant = "normal";
/** 항목 한 칸의 위아래 여백 = 리소스 Content의 Vertical Padding */
export type MenuCellPadding = ResourceContentVerticalPadding;

export type MenuItem = {
  value: string;
  label: ReactNode;
  caption?: ReactNode;
  /** 제목 왼쪽 슬롯 (리소스 Content의 Leading Content): 카테고리 색(Color Swatch), 상태(Status Toggle) 등. Select는 고른 항목의 것을 값 왼쪽에도 보여 준다 */
  leadingContent?: ReactNode;
  disable?: boolean;
  /** 지우기 같은 위험한 동작 (Resource/Content Negative=True: 제목 status/negative) */
  negative?: boolean;
  /** 검색 탭에서 거를 때 쓰는 글자. label이 글자면 생략 */
  text?: string;
};

type MenuProps = {
  variant?: MenuVariant;
  cellPadding?: MenuCellPadding;
  /** Figma "Search Tab" — 위 검색창. 입력하면 항목을 거른다 (Figma 기본값 True) */
  searchTab?: boolean;
  /**
   * Figma "Action Area" — 아래 버튼 줄(리소스 Action Area). 주면 보인다.
   * Leading Content(왼쪽 끝)·Trailing Content(오른쪽 끝)는 슬롯이라 쓰는 곳에서 원하는 액션을 넣는다. 하나만 넣어도 된다
   */
  actionArea?: { leadingContent?: ReactNode; trailingContent?: ReactNode };
  items: MenuItem[];
  /** 고른 값 (Active=True로 보인다) */
  value?: string;
  onSelect?: (value: string) => void;
  onClose?: () => void;
  /** 열리자마자 키보드로 움직일 수 있게 포커스한다 */
  autoFocus?: boolean;
  ariaLabel?: string;
  /**
   * 너비 (코드 전용, 2026-12-09). default = 320(size-menu-w), min = 최소 너비 140(size-menu-min-w).
   * 짧은 항목 두세 개짜리 메뉴(Task Menu, Avatar 메뉴, 설정 카테고리 더보기)가 min
   */
  width?: "default" | "min";
  /** 바깥 위아래 여백(space/xs)을 뺀다 (코드 전용, 2026-12-09). Popover가 위치를 잡는 메뉴(Task Menu, Avatar 메뉴) */
  flush?: boolean;
  /** 놓는 자리만 (absolute 위치, z-index 등) */
  className?: string;
};

export function Menu({
  variant: _variant,
  cellPadding = "8px",
  searchTab = true,
  actionArea,
  items,
  value,
  onSelect,
  onClose,
  autoFocus = false,
  ariaLabel,
  width = "default",
  flush = false,
  className,
}: MenuProps) {
  void _variant;
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => (item.text ?? String(item.label)).toLowerCase().includes(q));
  }, [items, query]);
  const [focusIndex, setFocusIndex] = useState(() => items.findIndex((i) => i.value === value));

  useEffect(() => {
    if (autoFocus) listRef.current?.focus();
  }, [autoFocus]);

  // 키보드로 고른 항목이 보이게 스크롤
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${focusIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [focusIndex]);

  const move = (delta: number) => {
    if (shown.length === 0) return;
    // 아직 고른 항목이 없으면(-1) ↓는 첫 항목, ↑는 끝 항목부터
    let i = focusIndex < 0 ? (delta > 0 ? -1 : shown.length) : focusIndex;
    for (let n = 0; n < shown.length; n++) {
      i = (((i + delta) % shown.length) + shown.length) % shown.length;
      if (!shown[i].disable) break;
    }
    setFocusIndex(i);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else if (e.key === "Home") setFocusIndex(0);
    else if (e.key === "End") setFocusIndex(shown.length - 1);
    else if ((e.key === "Enter" || (e.key === " " && e.target === listRef.current)) && shown[focusIndex] && !shown[focusIndex].disable)
      onSelect?.(shown[focusIndex].value);
    else if (e.key === "Escape") onClose?.();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className={cn(
        "flex min-w-[var(--size-menu-min-w)] flex-col items-start",
        width === "min" ? "w-[var(--size-menu-min-w)]" : "w-[var(--size-menu-w)]",
        !flush && "py-xs",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-h-[var(--size-menu-max-h)] w-full flex-1 flex-col overflow-clip rounded-lg border border-line-alternative bg-background-elevated shadow-large",
          // Search Tab이 있으면 검색 결과가 없거나 적어도 상자가 200 아래로 줄지 않는다 (2026-12-09)
          searchTab ? "min-h-[var(--size-menu-min-h)]" : "min-h-0",
        )}
      >
        {searchTab && (
          <div className="flex w-full flex-col border-b border-line-neutral p-xs">
            <SearchTab
              value={query}
              onChange={(next) => {
                setQuery(next);
                setFocusIndex(-1);
              }}
            />
          </div>
        )}
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={listRef}
            id={id}
            role="listbox"
            aria-label={ariaLabel}
            aria-activedescendant={shown[focusIndex] ? `${id}-${focusIndex}` : undefined}
            tabIndex={-1}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto px-sm py-xs outline-none [scrollbar-width:none]"
          >
            <div className="flex w-full flex-col gap-2xs">
              {shown.map((item, index) => (
                <ResourceContent
                  key={item.value}
                  id={`${id}-${index}`}
                  role="option"
                  data-index={index}
                  verticalPadding={cellPadding}
                  label={item.label}
                  caption={item.caption}
                  leadingContent={item.leadingContent}
                  active={item.value === value}
                  disable={item.disable}
                  negative={item.negative}
                  focus={index === focusIndex}
                  onPointerMove={() => !item.disable && setFocusIndex(index)}
                  onClick={() => !item.disable && onSelect?.(item.value)}
                />
              ))}
            </div>
          </div>
          {/* 목록이 넘칠 때만 그려진다 (ScrollBar가 넘침을 스스로 잰다) */}
          <ScrollBar target={listRef} className="py-xs" />
        </div>
        {/* Action Area: 상자 안 맨 아래 (Figma Menu Action Area는 Container 아래 끝에 놓인다). 상자가 잘라 아래 모서리가 따라 둥글다 */}
        {actionArea && (
          <ResourceActionArea leadingContent={actionArea.leadingContent} trailingContent={actionArea.trailingContent} />
        )}
      </div>
    </div>
  );
}

/**
 * Search Tab의 검색칸 (Figma: Menu > Search Tab). 메뉴 판에 바로 놓여 테두리·배경 상자가 없다: 돋보기 16 + 글자.
 * 크기·글자는 TextField Variant=Box, Size=32px와 같다 (안쪽 space/2xs·space/xs·space/sm, 간격 space/xs, Label 1/Regular)
 */
function SearchTab({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="relative flex w-full items-center gap-xs rounded-md pt-2xs pb-2xs pl-xs pr-sm text-label-alternative">
      <span className="relative flex shrink-0 items-center">
        <Icon name="search" size={16} />
      </span>
      <input
        aria-label="검색"
        placeholder="검색"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="relative min-w-0 flex-1 truncate bg-transparent py-1 typo-label-1-regular text-label-normal outline-none placeholder:text-label-assistive"
      />
    </label>
  );
}
