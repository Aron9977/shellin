import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./ui/Icon";

/**
 * Today Row (Figma: Today Row, 42:79644)
 * 투데이 목록의 한 행. Task Item(type="today")을 children으로 받는다.
 * variant 속성 (PRD 6장): Variant = Default | Focused | Empty
 *   Empty: 빈 자리 (32px, fill-alternative 74%)
 *   Focused: Figma에서는 + 아이콘이 있는 놓을 자리 모양이다 (Inbox Row의 Drop Target과 같은 모양)
 */
export type TodayRowVariant = "default" | "focused" | "empty";

type TodayRowProps = {
  variant?: TodayRowVariant;
  children?: ReactNode;
  className?: string;
};

export function TodayRow({ variant = "default", children, className }: TodayRowProps) {
  if (variant === "empty") {
    return (
      <div
        aria-hidden
        className={cn(
          "h-control-md w-full overflow-clip rounded-md bg-fill-alternative opacity-[var(--opacity-74)]",
          className,
        )}
      />
    );
  }

  if (variant === "focused") {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center overflow-clip rounded-md bg-fill-alternative py-row-drop-y",
          className,
        )}
      >
        <Icon name="plus-fill" className="size-icon-2xs text-label-assistive" />
      </div>
    );
  }

  return (
    <div className={cn("relative flex w-full items-start overflow-clip rounded-md", className)}>
      {children}
    </div>
  );
}
