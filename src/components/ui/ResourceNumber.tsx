import { cn } from "@/lib/cn";

/**
 * Resource/Number (Figma Components Library 33710:4724, 2026-12-15 가져옴)
 * Guide Popover의 리소스: 단계 표시(Page Indicator)의 번호 하나 (스토리북 `Components/Guide Popover/Resource/Number`).
 * variant 속성: Variant = Selected | Unselected → `selected`
 *
 * 구조 → 코드
 *   20×20(size-icon-lg) 원(radius/full), 숫자 Caption 2/Medium 가운데
 *   Selected: primary/normal 바탕 + static/white 숫자 (라이브러리의 초록 primary 대신 우리 primary)
 *   Unselected: fill/normal 바탕 + label/neutral 숫자
 */
type ResourceNumberProps = {
  /** 숫자 */
  label: number;
  /** 지금 단계 */
  selected?: boolean;
};

export function ResourceNumber({ label, selected = false }: ResourceNumberProps) {
  return (
    <span
      aria-current={selected ? "step" : undefined}
      className={cn(
        "flex size-icon-lg shrink-0 items-center justify-center rounded-full typo-caption-2-medium",
        selected ? "bg-primary-normal text-static-white" : "bg-fill-normal text-label-neutral",
      )}
    >
      {label}
    </span>
  );
}
