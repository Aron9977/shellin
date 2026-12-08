"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Switch (Figma: Switch, 358:80778)
 * 활성화 여부를 제어할 때 쓴다. 옵션의 적용 여부를 쉽게 알 수 있다.
 * variant 속성 → props: Size = Medium | Small → size, Active → active, Disable → disable
 * Figma 레이어
 *   Switch(트랙): 라운드 radius/full. Active=True면 primary/normal + 손잡이 오른쪽, False면 fill/strong + 손잡이 왼쪽
 *     Medium: 52×32, 안쪽 space/2xs, 손잡이 24 / Small: 39×24, 안쪽 space/3, 손잡이 18
 *   Thumb: static/white, radius/full, Shadow/Xsmall. Active=False면 투명도 74% (opacity/74, 2026-12-08)
 *   Interaction: 트랙 전체, label/normal (Disable=True면 없음)
 *   Disable=True: 전체 43% (opacity/43)
 */
export type SwitchSize = "medium" | "small";

type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "disabled"> & {
  size?: SwitchSize;
  /** Figma "Active" — 켜짐 */
  active?: boolean;
  /** Figma "Disable" */
  disable?: boolean;
  /** 눌러서 켜고 끌 때 */
  onActiveChange?: (active: boolean) => void;
  /** 스크린리더용 이름 (옆에 보이는 글자가 없을 때) */
  ariaLabel?: string;
};

const SIZE_CLASS: Record<SwitchSize, { track: string; thumb: string; on: string }> = {
  medium: {
    track: "h-control-md w-[var(--size-switch-medium-w)] p-2xs",
    thumb: "size-icon-xl",
    on: "translate-x-[var(--space-switch-medium-travel)]",
  },
  small: {
    track: "h-icon-xl w-[var(--size-switch-small-w)] p-3",
    thumb: "size-icon-md",
    on: "translate-x-[var(--space-switch-small-travel)]",
  },
};

export function Switch({
  size = "medium",
  active = false,
  disable = false,
  onActiveChange,
  ariaLabel,
  className,
  onClick,
  type = "button",
  ...rest
}: SwitchProps) {
  const s = SIZE_CLASS[size];
  return (
    <button
      type={type}
      role="switch"
      aria-checked={active}
      aria-label={ariaLabel}
      disabled={disable}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onActiveChange?.(!active);
      }}
      className={cn(
        "flex shrink-0 items-center justify-center",
        disable ? "cursor-not-allowed opacity-[var(--opacity-43)]" : "cursor-pointer",
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          "flex items-center overflow-clip rounded-full",
          "transition-colors duration-[var(--duration-switch)] ease-[var(--ease-switch)] motion-reduce:transition-none",
          !disable && "interaction",
          active ? "bg-primary-normal" : "bg-fill-strong",
          s.track,
        )}
      >
        {/* Thumb: 왼쪽 ↔ 오른쪽 끝으로 부드럽게 미끄러진다 (Figma는 justify-start / end → 코드는 translate로 움직임) */}
        <span
          className={cn(
            "shrink-0 rounded-full bg-static-white shadow-xsmall",
            "transition-[translate,opacity] duration-[var(--duration-switch)] ease-[var(--ease-switch)] motion-reduce:transition-none",
            active ? s.on : "translate-x-0 opacity-[var(--opacity-74)]",
            s.thumb,
          )}
        />
      </span>
    </button>
  );
}
