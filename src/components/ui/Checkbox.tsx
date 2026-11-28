"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Check box (Figma: Resource/Check box, 7:25112)
 * variant 속성: Size = Small | Medium, State = Unchecked | Checked | In Progress,
 *              Tight = True | False, Disable = True | False
 * In Progress는 일정의 "진행중" 상태를 위해 Shellin에서 추가한 상태다.
 */
export type CheckboxSize = "small" | "medium";
export type CheckboxState = "unchecked" | "checked" | "in-progress";

type CheckboxProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "disabled" | "role" | "aria-checked"
> & {
  size?: CheckboxSize;
  state?: CheckboxState;
  tight?: boolean;
  disable?: boolean;
  /** Checked 상태의 채움 색. 카테고리 색 토큰을 넘긴다. 예: "var(--denotives-violet)" */
  color?: string;
  /** 스크린리더용 이름 */
  label: string;
};

export function Checkbox({
  size = "small",
  state = "unchecked",
  tight = false,
  disable = false,
  color = "var(--primary-normal)",
  label,
  className,
  style,
  type = "button",
  ...rest
}: CheckboxProps) {
  const boxSize = size === "small" ? "size-checkbox-sm" : "size-checkbox-md";

  return (
    <button
      type={type}
      role="checkbox"
      aria-checked={state === "checked" ? true : state === "in-progress" ? "mixed" : false}
      aria-label={label}
      disabled={disable}
      style={{ ...style, ["--checkbox-color" as string]: color }}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center py-3xs",
        "[--interaction-inset:calc(-1*var(--space-2xs))_calc(-1*(var(--space-2xs)+var(--space-3xs)))] [--interaction-radius:var(--radius-full)]",
        !tight && "px-3xs",
        disable && "cursor-not-allowed opacity-[var(--opacity-28)]",
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          "relative flex items-center justify-center rounded-sm",
          boxSize,
          state === "unchecked" && "border-checkbox border-line-normal",
          state === "checked" && "bg-[var(--checkbox-color)]",
        )}
      >
        {state === "in-progress" && (
          <span className="absolute inset-0 rounded-sm bg-primary-normal opacity-[var(--opacity-52)]" />
        )}
        {state === "checked" && <Icon name="check" className="relative size-icon-xs" />}
        {state === "in-progress" && (
          <Icon name="dot-horizontal" className="relative size-icon-xs" />
        )}
      </span>
    </button>
  );
}
