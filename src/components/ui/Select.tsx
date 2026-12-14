"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";
import { Menu, type MenuItem } from "./Menu";
import { ResourceOutline } from "./ResourceOutline";

/**
 * Select (Figma: Select, 364:84142)
 * 드롭다운처럼 여러 옵션 중 하나를 확인하고 고른다. 펼친 목록은 Menu.
 * variant 속성 → props
 *   Size = Large | Medium | Small | Tiny → size
 *   Active → 값이 있음(value). False면 Placeholder(label/assistive), True면 Value(label/normal, Tiny는 label/neutral)
 *   Focus → focus. 목록이 열린 상태: 화살표가 위로, 테두리 Resource/Outline Focus=True, 아래에 Menu
 *     (focus를 주지 않으면 눌러서 열고 닫는다)
 *   Disable → disable, Overflow → overflow (True면 값이 줄바꿈, False면 한 줄 말줄임)
 *   Heading·Required·Supporting Text·Leading Icon → heading·required·supportingText·leadingIcon (주면 보임)
 *   Leading Content (2026-12-10, 코드 먼저): 고른 항목(options)의 leadingContent를 값 왼쪽에 보여 준다. 목록의 항목 왼쪽에도 같은 것이 보인다
 *     (카테고리 색 Color Swatch, 상태 Status Toggle 등. 내용은 항목이 갖고 있다)
 *   menuPlacement (코드 전용, 2026-12-14): 열린 목록의 너비와 놓이는 쪽. Fill(기본) = Select 너비에 맞춘다 / Start · End = Menu 기본 너비(320)로, Select의 왼쪽 · 오른쪽 끝에 맞춘다
 *     (좁은 Select인데 항목 글자가 길 때: Task Detail 종료 시간 "다음 날 00:15 (9시간)". Tiny는 늘 Menu 기본 너비라 Fill도 왼쪽 끝에 맞춘 320이다)
 *     valueLeadingContent (코드 전용, 2026-12-14): False면 값 왼쪽에는 보이지 않는다 (목록의 항목에는 그대로). Task Detail 상태가 미완료일 때
 * Figma 레이어
 *   Heading: Label 1/Medium label/neutral, Required "*" status/negative(space/3xs만큼 위로, 2026-12-10 요청), 아래 간격 space/xs
 *   Container: 라운드 radius/md(8, 모든 Size 같음. 2026-12-09 결정: 이전에는 Large·Medium radius/sm, Small radius/lg, Tiny radius/xs), 배경 background/elevated, 테두리 Resource/Outline
 *     Large 안쪽 space/sm, 간격 space/sm / Medium 위아래 space/xs·좌우 space/sm, 간격 space/xs
 *     Small 위아래 space/2xs·좌우 space/xs, 간격 space/xs (Content 간격 space/2xs)
 *     Tiny 배경·테두리·안쪽 여백 없음, Content 간격 space/2xs
 *   Text: 좌우 space/2xs(Tiny 0). Large·Medium Body 1/Regular, Small Label 1/Regular, Tiny Label 1/Medium
 *   Icon(Icon/Normal/Arrows Down·Up, label/normal): Large·Medium 16 + 안쪽 space/2xs,
 *     Small 13 + 안쪽 3.33 (아이콘 크기 토큰이 없어 14 + space/3), Tiny 14 + 안쪽 space/3xs
 *   Disable: 배경 fill/alternative, 테두리 line/alternative, 글자 label/disable (Small에 값이 있으면 label/alternative)
 *   Small (2026-12-03 Figma 수정): 높이 32 고정
 *   Supporting Text: Caption 1/Regular label/alternative
 *   Interaction: 전체, label/normal
 * 동작: 누르거나 ↓·Enter·Space로 열고, 바깥 클릭·Esc로 닫는다. 열린 목록은 ↑↓·Enter로 고른다.
 */
export type SelectSize = "large" | "medium" | "small" | "tiny";
export type SelectMenuPlacement = "fill" | "start" | "end";

type SelectProps = {
  size?: SelectSize;
  /** 고른 값. 없으면 Placeholder가 보인다 (Active=False) */
  value?: string;
  placeholder?: string;
  options: MenuItem[];
  onChange?: (value: string) => void;
  /** Figma "Focus" — 목록이 열린 모습. 주면 그 상태로 고정한다 (스토리용) */
  focus?: boolean;
  disable?: boolean;
  overflow?: boolean;
  /** Figma "Heading" + "Text" — 위 제목 */
  heading?: string;
  required?: boolean;
  /** Figma "Supporting Text" — 아래 도움말 */
  supportingText?: string;
  /** Figma "Leading Icon" — 등록된 아이콘 이름 (24) */
  leadingIcon?: IconName;
  /** 고른 항목의 Leading Content를 값 왼쪽에 보일지 (기본 True). False여도 목록의 항목에는 보인다 */
  valueLeadingContent?: boolean;
  /** Menu의 Search Tab (기본 꺼짐: 항목이 적은 설정 목록) */
  searchTab?: boolean;
  /** 열린 목록의 너비·놓이는 쪽. fill = Select 너비 / start · end = Menu 기본 너비로 Select의 왼쪽 · 오른쪽 끝에 맞춘다 */
  menuPlacement?: SelectMenuPlacement;
  /** 스크린리더용 이름 (heading이 없을 때) */
  ariaLabel?: string;
};

const SIZE_CLASS: Record<SelectSize, { box: string; content: string; text: string; icon: string; iconSize: IconSize }> = {
  large: { box: "gap-sm p-sm", content: "gap-xs", text: "px-2xs typo-body-1-regular", icon: "p-2xs", iconSize: 16 },
  medium: { box: "gap-xs px-sm py-xs", content: "gap-xs", text: "px-2xs typo-body-1-regular", icon: "p-2xs", iconSize: 16 },
  small: { box: "h-control-md gap-xs px-xs py-2xs", content: "gap-2xs", text: "px-2xs typo-label-1-regular", icon: "p-3", iconSize: 14 },
  tiny: { box: "gap-xs", content: "gap-2xs", text: "typo-label-1-medium", icon: "p-3xs", iconSize: 14 },
};

export function Select({
  size = "medium",
  value,
  placeholder = "Placeholder",
  options,
  onChange,
  focus: focusProp,
  disable = false,
  overflow = false,
  heading,
  required = false,
  supportingText,
  leadingIcon,
  valueLeadingContent = true,
  searchTab = false,
  menuPlacement = "fill",
  ariaLabel,
}: SelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openState, setOpenState] = useState(false);
  const open = !disable && (focusProp ?? openState);
  const s = SIZE_CLASS[size];
  const tiny = size === "tiny";
  const selected = options.find((o) => o.value === value);
  const active = selected !== undefined;

  // 바깥을 누르면 닫는다
  useEffect(() => {
    if (!openState) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenState(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openState]);

  const close = () => {
    setOpenState(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKey = (e: KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setOpenState(true);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative flex flex-col items-start gap-xs", !tiny && "w-full")}>
      {heading && (
        <label htmlFor={id} className="flex items-center gap-2xs typo-label-1-medium text-label-neutral">
          {heading}
          {required && <span className="-translate-y-3xs text-status-negative">*</span>}
        </label>
      )}
      <div className="relative flex w-full flex-col">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disable}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={heading ? undefined : ariaLabel}
          onClick={() => setOpenState((v) => !v)}
          onKeyDown={handleTriggerKey}
          className={cn(
            "relative flex w-full items-center text-left",
            // 라운드: 모든 Size radius/md (2026-12-09)
            "rounded-md",
            !tiny && disable && "bg-fill-alternative",
            disable ? "cursor-not-allowed" : "interaction cursor-pointer",
            s.box,
          )}
        >
          {!tiny && (
            disable ? (
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-line-alternative" />
            ) : (
              <ResourceOutline focus={open} />
            )
          )}
          <span className={cn("relative flex min-w-0 flex-1 items-center", s.content)}>
            {leadingIcon && <Icon name={leadingIcon} size={24} className="text-label-normal" />}
            {/* 고른 항목의 Leading Content. 글자와 같은 좌우 여백(space/2xs)만큼 안쪽에서 시작한다 */}
            {valueLeadingContent && selected?.leadingContent && (
              <span className={cn("flex shrink-0 items-center", !tiny && "pl-2xs", disable && "opacity-[var(--opacity-43)]")}>
                {selected.leadingContent}
              </span>
            )}
            <span className={cn("flex min-w-0 flex-1 items-center", s.text)}>
              <span
                className={cn(
                  "min-w-0 flex-1",
                  overflow ? "break-words" : "truncate",
                  disable
                    ? active && size === "small"
                      ? "text-label-alternative"
                      : "text-label-disable"
                    : active
                      ? tiny
                        ? "text-label-neutral"
                        : "text-label-normal"
                      : "text-label-assistive",
                )}
              >
                {active ? (selected.text ?? selected.label) : placeholder}
              </span>
            </span>
            <span className={cn("flex shrink-0 items-center justify-center text-label-normal", s.icon)}>
              <Icon name={open ? "arrows-up" : "arrows-down"} size={s.iconSize} />
            </span>
          </span>
        </button>
        {open && (
          <Menu
            items={options}
            value={value}
            searchTab={searchTab}
            autoFocus={focusProp === undefined}
            ariaLabel={heading ?? ariaLabel}
            onSelect={(v) => {
              onChange?.(v);
              close();
            }}
            onClose={close}
            // 버튼과 목록 사이는 Menu가 가진 위쪽 여백(space/xs) 그대로 (2026-12-10 요청: 이전에는 space/2xs만큼 끌어올려 Menu와 달랐다)
            className={cn("absolute top-full z-30", menuPlacement === "end" ? "right-0" : "left-0", !tiny && menuPlacement === "fill" && "!w-full")}
          />
        )}
      </div>
      {supportingText && <p className="w-full typo-caption-1-regular text-label-alternative">{supportingText}</p>}
    </div>
  );
}
