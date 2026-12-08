import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Number Button (Figma: 7:24372, 이전 이름 Number Badge, 2026-12-08)
 * variant 속성 (PRD 6장): Selected = True | False, Active = True | False (2026-12-08)
 *   Selected=True: fill/normal 칸, 글자 Caption 1/Tabular - Regular, label/alternative (Figma Number Badge 원본)
 *   Selected=False: 칸 없음, 글자 Caption 1/Tabular - Regular, label/alternative (Day Label "오늘", GNB 개수)
 *   Active=True (Selected와 상관없이): primary/normal 칸 + 뒤에 빛 번짐 2겹(primary/normal 35%, 흐림),
 *     글자 Caption 1/Tabular - Medium, static/white (Figma Calendar Day Selected 57:95589의 파란 칸)
 * 공통: 가로·세로 22×22 고정(size-number-button), 라운드 radius/md, 글자 가운데, 인터랙션 레이어
 */
type NumberButtonProps = HTMLAttributes<HTMLSpanElement> & {
  /** Figma "Selected": 회색 칸을 그린다 */
  selected?: boolean;
  /** Figma "Active": 파란 칸 + 빛 번짐 */
  active?: boolean;
};

export function NumberButton({ selected = false, active = false, className, children, ...rest }: NumberButtonProps) {
  return (
    <span
      className={cn(
        "interaction inline-flex size-number-button shrink-0 items-center justify-center rounded-md whitespace-nowrap",
        active
          ? "typo-caption-1-tabular-medium text-static-white"
          : "typo-caption-1-tabular-regular text-label-alternative",
        !active && selected && "bg-fill-normal",
        className,
      )}
      {...rest}
    >
      {active && (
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
