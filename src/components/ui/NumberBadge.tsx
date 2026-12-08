import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Number Badge (Figma: Number Badge, 7:24372) — variant 속성 없음
 *   배경 fill/normal, 라운드 radius/md, 글자 Caption 1/Tabular - Regular, label/alternative
 *   크기는 가로·세로 22×22 고정(size-number-badge, 2026-12-08). 글자 길이와 상관없이 같은 크기, 글자는 가운데.
 * Home의 Day Label 인스턴스는 배경을 숨기고(filled=false), Active에서는 라운드 6을 쓴다(radius="day-badge").
 * 같은 속성의 클래스가 겹치지 않도록 className 대신 이 두 prop으로 바꾼다.
 */
type NumberBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** 배경 fill/normal을 그린다 (Figma 기본값) */
  filled?: boolean;
  radius?: "md" | "day-badge";
};

export function NumberBadge({
  filled = true,
  radius = "md",
  className,
  children,
  ...rest
}: NumberBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex size-number-badge shrink-0 items-center justify-center",
        "typo-caption-1-tabular-regular whitespace-nowrap text-label-alternative",
        filled && "bg-fill-normal",
        radius === "md" ? "rounded-md" : "rounded-day-badge",
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
