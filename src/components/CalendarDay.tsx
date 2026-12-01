import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Calendar Day (Figma: Calendar Day, 21:43373)
 * 미니 캘린더의 날짜 한 칸.
 * variant 속성 (PRD 6장): State = Default | Selected | Disable | Focus
 *   Default: Label 1/Tabular - Regular, label/normal
 *   Disable: 다른 달의 날짜. Label 1/Tabular - Regular, label/alternative (눌러서 그 날짜로 옮길 수는 있다)
 *   Selected: 20×20 primary/normal 배경(라운드 6) + 뒤에 18px 빛 번짐 2겹(primary/normal 35%, 흐림),
 *             Label 1/Tabular - Medium, static/white
 *   Focus: 오늘 날짜. 20×20 fill/strong 배경(라운드 6), Label 1/Tabular - Medium, label/normal
 *   값은 component-values.css (--radius-calendar-day, --blur-calendar-day-glow)
 */
export type CalendarDayState = "default" | "selected" | "disable" | "focus";

type CalendarDayProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  state?: CalendarDayState;
  /** 날짜 숫자. 예: 22 */
  day: number;
};

export function CalendarDay({ state = "default", day, className, type = "button", ...rest }: CalendarDayProps) {
  const selected = state === "selected";
  const focus = state === "focus";
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "interaction relative flex w-day-label items-center justify-center rounded-calendar-day",
        selected
          ? "typo-label-1-tabular-medium text-static-white"
          : focus
            ? "typo-label-1-tabular-medium text-label-normal"
            : cn("typo-label-1-tabular-regular", state === "disable" ? "text-label-alternative" : "text-label-normal"),
        className,
      )}
      {...rest}
    >
      {selected && (
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {/* Gradient 2겹: 배경 뒤 빛 번짐 */}
          {[0, 1].map((layer) => (
            <span
              key={layer}
              className="absolute top-1/2 left-1/2 size-icon-md -translate-1/2 rounded-full bg-primary-normal opacity-[var(--opacity-35)] blur-[var(--blur-calendar-day-glow)]"
            />
          ))}
          {/* background */}
          <span className="absolute top-1/2 left-1/2 size-day-label -translate-1/2 rounded-calendar-day bg-primary-normal" />
        </span>
      )}
      {focus && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-day-label -translate-1/2 rounded-calendar-day bg-fill-strong"
        />
      )}
      <span className="relative">{day}</span>
    </button>
  );
}
