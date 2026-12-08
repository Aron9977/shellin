"use client";

import { useState, type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Number Button (Figma: 7:24372, 이전 이름 Number Badge, 2026-12-08)
 * variant 속성 (PRD 6장): Active = True | False, Selected = True | False (2026-12-08)
 *   Active=True: fill/normal 칸, 글자 Caption 1/Tabular - Regular, label/alternative (Figma Number Badge 원본). Calendar의 오늘
 *   Active=False: 칸 없음, 글자 Caption 1/Tabular - Regular, label/alternative (Day Label "오늘", GNB 개수)
 *   Selected=True (Active와 상관없이): primary/normal 칸 + 뒤에 빛 번짐 2겹(primary/normal 35%, 흐림),
 *     글자 Caption 1/Tabular - Medium, static/white (Figma Calendar Day Selected 57:95589의 파란 칸). Calendar의 선택한 날짜
 * 공통: 가로·세로 24×24 고정(size-number-button), 라운드 radius/md, 글자 가운데, 인터랙션 레이어
 * 누르면 Selected True ↔ False가 바뀐다 (기본 동작, 2026-12-08). selected를 넘기면 쓰는 곳이 정한다
 *   (GNB 개수·Day Label "오늘"처럼 바뀌면 안 되는 곳은 selected={false}로 고정)
 */
type NumberButtonProps = HTMLAttributes<HTMLSpanElement> & {
  /** Figma "Active": 회색 칸을 그린다 */
  active?: boolean;
  /** Figma "Selected": 파란 칸 + 빛 번짐. 넘기지 않으면 누를 때마다 스스로 True ↔ False */
  selected?: boolean;
};

export function NumberButton({
  active = false,
  selected: selectedProp,
  className,
  children,
  onClick,
  ...rest
}: NumberButtonProps) {
  const [ownSelected, setOwnSelected] = useState(false);
  const controlled = selectedProp !== undefined;
  const selected = controlled ? selectedProp : ownSelected;
  return (
    <span
      className={cn(
        "interaction inline-flex size-number-button shrink-0 items-center justify-center rounded-md whitespace-nowrap",
        selected
          ? "typo-caption-1-tabular-medium text-static-white"
          : "typo-caption-1-tabular-regular text-label-alternative",
        !selected && active && "bg-fill-normal",
        className,
      )}
      onClick={(e) => {
        if (!controlled) setOwnSelected((v) => !v);
        onClick?.(e);
      }}
      {...rest}
    >
      {selected && (
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {/* Gradient 2겹: 배경 뒤 빛 번짐 (Calendar Day Selected와 같은 값) */}
          {[0, 1].map((layer) => (
            <span
              key={layer}
              className="absolute top-1/2 left-1/2 size-icon-md -translate-1/2 rounded-full bg-primary-normal opacity-[var(--opacity-35)] blur-[var(--blur-calendar-day-glow)]"
            />
          ))}
          {/* background */}
          <span className="absolute inset-0 rounded-md bg-primary-normal" />
        </span>
      )}
      <span className="relative">{children}</span>
    </span>
  );
}
