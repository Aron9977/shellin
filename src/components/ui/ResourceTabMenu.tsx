"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * Resource/Tab Menu (Figma Components Library 33762:17775, 2026-12-15 가져옴)
 * Tab Menu 안의 탭 하나. Tab Menu의 리소스 (스토리북 `Components/Tab Menu/Resource/Tab Menu`).
 * variant 속성: Active = True | False, Disabled = True | False / Leading Icon · Trailing Icon(있을 때만), Text
 *
 * 구조 → 코드
 *   Tab(높이는 Tab Menu가 정함) > Container(Leading Icon + Text + Trailing Icon, 최소 너비 control-md 32, 사이 space/2xs) + Indicator + Interaction
 *   Text: Size별 글자 스타일 (Tab Menu Size를 그대로 받는다. Figma 리소스는 Body 2/Bold이고 Tab Menu 인스턴스가 크기별로 덮어쓴다)
 *     Small = Label 1/Bold, Medium = Body 1/Bold, Large = Headline/Bold
 *     Active=False → label/alternative, Active=True → label/strong, Disabled=True → label/disable
 *   Icon: 16, 글자색을 따른다. Figma Disabled의 간격 space/xs는 다른 상태와 맞춰 space/2xs로 둔다
 *   Indicator: Container 아래 2px(space/3xs) 밑줄. Active=True → label/strong, Active+Disabled → fill/alternative
 *     Tab Menu 안에서는 Tab Menu가 밑줄 하나를 미끄러지게 그려서 indicator={false}로 끈다 (코드 전용)
 *   Interaction: 좌우로 space/2xs 바깥까지, radius/md (Figma 3.5px → 가까운 토큰). Disabled면 없다
 */
export type TabMenuSize = "small" | "medium" | "large";

export const TAB_MENU_TYPO: Record<TabMenuSize, string> = {
  small: "typo-label-1-bold",
  medium: "typo-body-1-bold",
  large: "typo-headline-bold",
};

export type ResourceTabMenuProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled" | "className"> & {
  /** 탭 글자 (Figma Text) */
  label: ReactNode;
  /** 선택된 탭 */
  active?: boolean;
  /** 누를 수 없음 */
  disable?: boolean;
  /** 글자 크기 (Tab Menu Size) */
  size?: TabMenuSize;
  /** Figma Leading Icon: 등록된 아이콘 이름. 주면 보인다 */
  leadingIcon?: IconName;
  /** Figma Trailing Icon: 등록된 아이콘 이름. 주면 보인다 */
  trailingIcon?: IconName;
  /** Active일 때 밑줄을 직접 그린다 (코드 전용. Tab Menu는 미끄러지는 밑줄을 따로 그려 끈다) */
  indicator?: boolean;
  /** 줄을 채우는 Tab Menu(Resize=Fill)에서 같은 너비로 나뉜다 (코드 전용, Tab Menu가 넘긴다) */
  fill?: boolean;
};

export const ResourceTabMenu = forwardRef<HTMLButtonElement, ResourceTabMenuProps>(function ResourceTabMenu(
  { label, active = false, disable = false, size = "small", leadingIcon, trailingIcon, indicator = true, fill = false, type = "button", ...rest },
  ref,
) {
  const color = disable ? "text-label-disable" : active ? "text-label-strong" : "text-label-alternative";
  return (
    <button
      ref={ref}
      type={type}
      role="tab"
      aria-selected={active}
      disabled={disable}
      {...rest}
      className={cn(
        "flex h-full items-center justify-center rounded-md",
        !disable && "interaction [--interaction-inset:0_calc(-1*var(--space-2xs))]",
        fill ? "min-w-0 flex-1" : "shrink-0",
        disable && "cursor-not-allowed",
      )}
    >
      <span
        data-tab-container
        className={cn(
          "relative flex h-full min-w-control-md items-center justify-center gap-2xs whitespace-nowrap",
          "transition-colors duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
          TAB_MENU_TYPO[size],
          color,
        )}
      >
        {leadingIcon && <Icon name={leadingIcon} size={16} />}
        <span className="truncate">{label}</span>
        {trailingIcon && <Icon name={trailingIcon} size={16} />}
        {indicator && active && (
          <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-3xs", disable ? "bg-fill-alternative" : "bg-label-strong")} />
        )}
      </span>
    </button>
  );
});
