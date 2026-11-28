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
          "flex w-full items-center justify-center rounded-md bg-fill-alternative py-row-drop-y",
          className,
        )}
      >
        <Icon name="plus-fill" className="size-icon-2xs text-label-assistive" />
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
      {variant === "focused" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 inset-x-[var(--space-inbox-focus-x)] overflow-clip rounded-lg bg-fill-alternative opacity-[var(--opacity-61)]"
        />
      )}
      {children}
    </div>
  );
}
