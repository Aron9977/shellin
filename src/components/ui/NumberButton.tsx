"use client";

import { useState, type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Number Button (Figma: 7:24372, 이전 이름 Number Badge, 2026-12-08)
 * 디자인은 Calendar Day(21:43373)를 따른다. 크기만 24×24, 라운드 radius/md(8) (2026-12-08 결정)
 * variant 속성 (PRD 6장): Active, Selected, Disable = True | False
 *   기본: 칸 없음, 글자 Label 1/Tabular - Regular, label/normal (Calendar Day Default)
 *   Active=True: fill/strong 칸, 글자 Label 1/Tabular - Medium, label/normal (Calendar Day Focus, 캘린더의 오늘)
 *   Selected=True (Active와 상관없이): primary/normal 칸 + 뒤에 빛 번짐 2겹(primary/normal 35%, 흐림),
 *     글자 Label 1/Tabular - Medium, static/white (Calendar Day Selected, 캘린더의 선택한 날짜)
 *   Disable=True: 글자만 label/alternative (Calendar Day Disable, 다른 달 날짜). 누를 수는 있다.
 *     Selected=True면 칸·빛 번짐·흰 글자를 통째로 흐리게 한다 (opacity/52)
 * 공통: 가로·세로 24×24 고정(size-number-button), 라운드 radius/md, 글자 가운데, 인터랙션 레이어
 * 누르면 Selected True ↔ False가 바뀐다 (기본 동작). selected를 넘기면 쓰는 곳이 정한다
 *   (GNB 개수·Day Label "오늘"처럼 바뀌면 안 되는 곳은 selected={false}로 고정)
 */
type NumberButtonProps = HTMLAttributes<HTMLSpanElement> & {
  /** Figma "Active": 회색 칸 (캘린더의 오늘) */
  active?: boolean;
  /** Figma "Selected": 파란 칸 + 빛 번짐. 넘기지 않으면 누를 때마다 스스로 True ↔ False */
  selected?: boolean;
  /** Figma "Disable": 흐린 글자 (다른 달 날짜) */
  disable?: boolean;
};

export function NumberButton({
  active = false,
  selected: selectedProp,
  disable = false,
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
        selected || active ? "typo-label-1-tabular-medium" : "typo-label-1-tabular-regular",
        selected ? "text-static-white" : disable ? "text-label-alternative" : "text-label-normal",
        !selected && active && "bg-fill-strong",
        selected && disable && "opacity-[var(--opacity-52)]",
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
