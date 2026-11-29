"use client";

import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Segmented Control (Figma: Segmented Control, 21:48484)
 * variant 속성: Variant = Outlined | Solid, Size = Large | Medium | Small
 * 홈 화면은 Solid/Small만 쓴다. 나머지 조합은 Figma 값을 읽은 뒤에 추가한다.
 * 옵션 하나 = Figma Resource/Button 하나 (Label, Leading Icon)
 */
export type SegmentedControlVariant = "solid";
export type SegmentedControlSize = "small";

export type SegmentedOption<T extends string> = {
  value: T;
  /** Resource/Button "Label" */
  label: string;
  /** Resource/Button "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다. 색은 글자색을 상속 */
  leadingIcon?: IconName;
};

/** Size별 Leading Icon 크기. Figma Solid/Small은 13px이지만 크기 토큰이 없어 14로 맞췄다 */
const ICON_SIZE: Record<SegmentedControlSize, IconSize> = { small: 14 };

type SegmentedControlProps<T extends string> = {
  variant?: SegmentedControlVariant;
  size?: SegmentedControlSize;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 스크린리더용 그룹 이름 */
  label: string;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "small",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex h-control-sm items-center rounded-segment bg-fill-normal p-3xs",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "interaction flex h-segment-item min-w-0 flex-1 items-center justify-center overflow-clip rounded-md px-10",
              !active && "[--interaction-radius:var(--radius-sm)]",
              active && "bg-background-elevated shadow-segment-active",
            )}
          >
            {active && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-md bg-static-white opacity-[var(--opacity-16)] shadow-segment-highlight"
              />
            )}
            <span
              className={cn(
                "relative flex items-center gap-3 truncate typo-label-2-medium",
                active
                  ? "text-label-normal"
                  : "text-label-alternative opacity-[var(--opacity-88)]",
              )}
            >
              {option.leadingIcon && <Icon name={option.leadingIcon} size={ICON_SIZE[size]} />}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
