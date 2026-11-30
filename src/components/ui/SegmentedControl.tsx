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
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "relative flex h-control-sm items-center rounded-segment bg-fill-normal p-3xs",
        className,
      )}
    >
      {/*
        활성 배경 하나를 탭 사이로 옆으로 미끄러뜨린다 (--duration-segment, --ease-segment).
        너비 = 안쪽 너비 / 탭 수, 위치 = 활성 탭 순서 × 자기 너비. 탭 버튼은 이보다 뒤에 있어 위에 그려진다.
      */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-3xs left-3xs h-segment-item rounded-md bg-background-elevated shadow-segment-active transition-transform duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none"
        style={{
          width: `calc((100% - var(--space-3xs) * 2) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      >
        <span className="absolute inset-0 rounded-md bg-static-white opacity-[var(--opacity-16)] shadow-segment-highlight" />
      </span>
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
            )}
          >
            <span
              className={cn(
                "relative flex items-center gap-3 truncate typo-label-2-medium",
                "transition-colors duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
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
