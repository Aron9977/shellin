"use client";

import { cn } from "@/lib/cn";
import { CATEGORY_COLORS } from "@/lib/tasks";

/**
 * Color Picker (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 카테고리 색 견본 중 하나를 고른다. 값은 시맨틱 컬러 토큰 이름 (categories.color, 예: "denotives-violet").
 * variant 속성 → props: Size = Small → size
 *   견본: 원형 size-icon-lg, 사이 space/xs. 고른 견본은 바깥에 label/normal 테두리(2px, 견본과 2px 띄움)
 *   Interaction: 견본마다 (hover·pressed)
 * 키보드: Tab으로 견본 사이를 옮기고 Enter·Space로 고른다 (radio 그룹)
 */
export type ColorPickerSize = "small";

type ColorPickerProps = {
  size?: ColorPickerSize;
  value?: string;
  onChange?: (color: string) => void;
  /** 고를 수 있는 색 (기본: CATEGORY_COLORS 8개) */
  colors?: readonly string[];
  ariaLabel?: string;
  className?: string;
};

/** 화면에 읽어 줄 색 이름 */
const COLOR_NAMES: Record<string, string> = {
  "denotives-violet": "보라",
  "primary-normal": "파랑",
  "denotives-skyblue": "하늘",
  "status-positive": "초록",
  "denotives-yellow": "노랑",
  "denotives-orange": "주황",
  "status-negative": "빨강",
  "denotives-light-brown": "갈색",
};

export function ColorPicker({ size: _size, value, onChange, colors = CATEGORY_COLORS, ariaLabel = "색", className }: ColorPickerProps) {
  void _size;
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("flex flex-wrap items-center gap-xs p-3xs", className)}>
      {colors.map((color) => {
        const active = color === value;
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={COLOR_NAMES[color] ?? color}
            onClick={() => onChange?.(color)}
            className={cn(
              "interaction relative size-icon-lg shrink-0 cursor-pointer rounded-full",
              active && "outline-2 outline-offset-2 outline-label-normal outline-solid",
            )}
            style={{ backgroundColor: `var(--${color})` }}
          />
        );
      })}
    </div>
  );
}
