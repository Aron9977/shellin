"use client";

import { cn } from "@/lib/cn";

/**
 * Segmented Control (Figma: Segmented Control, 21:48484)
 * variant 속성: Variant = Outlined | Solid, Size = Large | Medium | Small
 * 홈 화면은 Solid/Small만 쓴다. 나머지 조합은 Figma 값을 읽은 뒤에 추가한다.
 */
export type SegmentedControlVariant = "solid";
export type SegmentedControlSize = "small";

export type SegmentedOption<T extends string> = { value: T; label: string };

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
              "interaction flex h-segment-item min-w-0 flex-1 items-center justify-center overflow-clip rounded-md px-segment-x",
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
                "relative flex items-center gap-segment-gap truncate typo-label-2-medium",
                active
                  ? "text-label-normal"
                  : "text-label-alternative opacity-[var(--opacity-88)]",
              )}
            >
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
