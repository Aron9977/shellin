import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./ui/Icon";

/**
 * Inbox Row (Figma: Inbox Row, 58:98630)
 * 인박스 목록의 한 행. Task Item(type="inbox")을 children으로 받는다.
 * variant 속성 (PRD 6장): Variant = Default | Focused | Empty | Drop Target
 *   Focused: 선택된 행 강조 (fill-alternative 61%, 라운드 lg)
 *   Empty: 빈 자리 (32px, fill-alternative 74%)
 *   Drop Target: 드래그 중 놓을 자리 (+ 아이콘)
 */
export type InboxRowVariant = "default" | "focused" | "empty" | "drop-target";

type InboxRowProps = {
  variant?: InboxRowVariant;
  children?: ReactNode;
  className?: string;
};

export function InboxRow({ variant = "default", children, className }: InboxRowProps) {
  if (variant === "empty") {
    return (
      <div
        aria-hidden
        className={cn(
          "h-control-md w-full rounded-md bg-fill-alternative opacity-[var(--opacity-74)]",
          className,
        )}
      />
    );
  }

  if (variant === "drop-target") {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center rounded-md bg-fill-alternative py-10",
          className,
        )}
      >
        <Icon name="plus-fill" size={12} className="text-label-assistive" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex w-full items-start",
        variant === "focused" ? "rounded-lg" : "rounded-md",
        className,
      )}
    >
      {/* Focused 배경: 행 너비 그대로 (목록 여백 왼쪽 space/xs, 오른쪽 space/2xs 안쪽).
          Default로 돌아가면 사라지지 않고 서서히 흐려진다 */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 overflow-clip rounded-lg bg-fill-alternative",
          "transition-opacity duration-[var(--duration-inbox-row-fade)] ease-[var(--ease-inbox-row-fade)] motion-reduce:transition-none",
          variant === "focused" ? "opacity-[var(--opacity-61)]" : "opacity-0",
        )}
      />
      {children}
    </div>
  );
}
