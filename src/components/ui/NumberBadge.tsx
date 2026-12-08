import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Number Badge (Figma: Number Badge, 7:24372)
 * variant 속성 (PRD 6장): Variant = Primary | Secondary | Tertiary (2026-12-08 추가)
 *   Primary: primary/normal 배경 + 뒤에 빛 번짐 2겹(primary/normal 35%, 흐림), 글자 Caption 1/Tabular - Medium, static/white
 *            (Figma Calendar Day Selected 57:95589의 파란 칸과 같은 모양)
 *   Secondary: fill/normal 배경, 글자 Caption 1/Tabular - Regular, label/alternative (Figma Number Badge 원본)
 *   Tertiary: 배경 없음, 글자 Caption 1/Tabular - Regular, label/alternative (Day Label "오늘", GNB 개수)
 * 공통: 가로·세로 22×22 고정(size-number-badge), 라운드 radius/md, 글자 가운데.
 *   인터랙션 레이어(interaction): 배지와 같은 크기·라운드 (2026-12-08)
 */
export type NumberBadgeVariant = "primary" | "secondary" | "tertiary";

type NumberBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Figma "Variant" */
  variant?: NumberBadgeVariant;
};

export function NumberBadge({ variant = "secondary", className, children, ...rest }: NumberBadgeProps) {
  const primary = variant === "primary";
  return (
    <span
      className={cn(
        "interaction inline-flex size-number-badge shrink-0 items-center justify-center rounded-md",
        "whitespace-nowrap",
        primary
          ? "typo-caption-1-tabular-medium text-static-white"
          : "typo-caption-1-tabular-regular text-label-alternative",
        variant === "secondary" && "bg-fill-normal",
        className,
      )}
      {...rest}
    >
      {primary && (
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
