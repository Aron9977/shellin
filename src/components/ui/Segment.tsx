"use client";

import { createContext, useContext, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Segment (Figma: Resource/Button, 21:48539. 이전 코드 이름 ResourceButton, 2026-12-08에 Segment로 바꿈)
 * Segmented Control 안의 Segment 하나. Segmented Control의 Segment 1, 2 … 레이어가 이 컴포넌트의 인스턴스다.
 * Figma 속성 → props
 *   Label → label, ┗ Leading Icon → leadingIcon (주면 Label 왼쪽에 보임. Segment마다 따로 정한다), Divider → divider, Active → active
 *   Variant = Solid | Outlined, Size = Small | Medium | Large → Home에서 쓰는 Solid/Small만 만든다
 * Figma 레이어
 *   Active: Background(background/elevated + 그림자) + 위 하이라이트(static/white 16%), Content(Label/Normal)
 *   Inactive: Divider(오른쪽 1px line/alternative, 위아래 space/2xs 안쪽), Content 88% (label/alternative)
 *     (2026-12-10: 이전에는 선에 투명도 8%를 한 번 더 곱해 다크에서 보이지 않았다. Figma의 8%는 Light의 line/alternative 값 자체다)
 *   Interaction: 버튼 전체, label/normal, 라운드 radius/md (Active·Inactive 같음)
 * Segmented Control 안에서는 활성 배경을 Segmented Control이 하나로 그려 탭 사이로 미끄러뜨린다.
 */
export type SegmentVariant = "solid";
export type SegmentSize = "small";

/** Segmented Control이 안쪽 Segment에 넘기는 값 */
export const SegmentedContext = createContext<{
  value: string;
  onChange: (value: string) => void;
  size: SegmentSize;
} | null>(null);

/** Size별 Leading Icon 크기. Figma Solid/Small은 13px이지만 크기 토큰이 없어 14로 맞췄다 */
const ICON_SIZE: Record<SegmentSize, IconSize> = { small: 14 };

type SegmentProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> & {
  /** Segmented Control에서 이 Segment를 가리키는 값 */
  value: string;
  /** Figma "Label" */
  label: string;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  leadingIcon?: IconName;
  /** Figma "Divider" — Inactive일 때 오른쪽 구분선. Figma 기본값은 켜짐, Home은 꺼짐 */
  divider?: boolean;
  /** Figma "Active". Segmented Control 안에서는 선택된 값으로 정해져서 줄 필요가 없다 */
  active?: boolean;
  variant?: SegmentVariant;
  size?: SegmentSize;
};

export function Segment({
  value,
  label,
  leadingIcon,
  divider = false,
  active: activeProp = false,
  variant: _variant,
  size: sizeProp = "small",
  className,
  onClick,
  type = "button",
  ...rest
}: SegmentProps) {
  void _variant;
  const segmented = useContext(SegmentedContext);
  const active = segmented ? segmented.value === value : activeProp;
  const size = segmented?.size ?? sizeProp;

  return (
    <button
      type={type}
      role={segmented ? "tab" : undefined}
      aria-selected={segmented ? active : undefined}
      aria-pressed={segmented ? undefined : active}
      onClick={(event) => {
        onClick?.(event);
        segmented?.onChange(value);
      }}
      className={cn(
        "interaction flex h-segment-item min-w-0 flex-1 items-center justify-center rounded-md px-10",
        className,
      )}
      {...rest}
    >
      {/* Active / Background: Segmented Control 밖에서 혼자 쓸 때만 그린다 (안에서는 Segmented Control이 미끄러지는 배경을 그린다) */}
      {active && !segmented && (
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md bg-background-elevated shadow-segment-active">
          <span className="absolute inset-0 rounded-md bg-static-white opacity-[var(--opacity-16)] shadow-segment-highlight" />
        </span>
      )}
      {/* Inactive / Divider */}
      {!active && divider && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-2xs right-[calc(-1*var(--size-hairline))] w-hairline bg-line-alternative"
        />
      )}
      {/* Content */}
      <span
        className={cn(
          "relative flex items-center gap-3 truncate typo-label-2-medium",
          "transition-[color,opacity] duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none",
          active ? "text-label-normal" : "text-label-alternative opacity-[var(--opacity-88)]",
        )}
      >
        {/*
          Leading Icon: Label 왼쪽.
          아이콘은 16 틀 안에 1.4 정도 투명한 여백을 두고 그려져(14로 그리면 약 1.2px) 왼쪽 여백이 오른쪽(글자 끝)보다 넓어 보인다.
          그만큼 왼쪽으로 당겨(space/1) 눈에 보이는 좌우 여백을 맞춘다.
        */}
        {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE[size]} className="-ml-1" />}
        {label}
      </span>
    </button>
  );
}
