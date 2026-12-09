"use client";

import { cn } from "@/lib/cn";
import { CATEGORY_COLORS } from "@/lib/tasks";
import { ColorSwatch, type ColorSwatchSize } from "./ColorSwatch";

/**
 * Color Picker (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 카테고리 색 견본 중 하나를 고른다. 값은 시맨틱 컬러 토큰 이름 (categories.color, 예: "denotives-violet").
 * variant 속성 → props: Size = Large | Small → size (2026-12-09: 이전 Small(20)을 Large로, 새 12를 Small로)
 *   견본: Color Swatch (Large 20 · radius/md 8, Small 12 · radius/sm 4), 사이 space/xs.
 *     고른 견본은 바깥에 label/normal 테두리(2px, 견본과 2px 띄움). 테두리·인터랙션 레이어도 견본의 라운드를 따른다
 *   Interaction: 견본마다 (hover·pressed)
 * 키보드: Tab으로 견본 사이를 옮기고 Enter·Space로 고른다 (radio 그룹)
 */
export type ColorPickerSize = ColorSwatchSize;

/** 견본을 감싼 버튼의 라운드 (Color Swatch와 같게) */
const RADIUS_CLASS: Record<ColorPickerSize, string> = { large: "rounded-md", small: "rounded-sm" };

type ColorPickerProps = {
  size?: ColorPickerSize;
  value?: string;
  onChange?: (color: string) => void;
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

export function ColorPicker({ size = "large", value, onChange, ariaLabel = "색", className }: ColorPickerProps) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("flex flex-wrap items-center gap-xs p-3xs", className)}>
      {CATEGORY_COLORS.map((color) => {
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
              "interaction relative shrink-0 cursor-pointer",
              RADIUS_CLASS[size],
              active && "outline-2 outline-offset-2 outline-label-normal outline-solid",
            )}
          >
            <ColorSwatch size={size} color={`var(--${color})`} />
          </button>
        );
      })}
    </div>
  );
}
