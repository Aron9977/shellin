"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Check box (Figma: Resource/Check box, 7:25112)
 * variant 속성: Size = Small | Medium, State = Unchecked | Checked | In Progress, Tight, Disable
 * Home에서 쓰는 조합만 만든다: Size=Small, Tight=True, Disable=False, State 3종
 *   16×20 (위아래 space/3xs), 상자 16 라운드 radius/sm
 *   Unchecked: 테두리 1.5 line/normal
 *   Checked: 채움 primary/normal (카테고리 색으로 바꿀 수 있음) + 체크 static/white
 *   In Progress: primary/normal 52% + 가로 점 static/white
 *   인터랙션: 28×28 원, Figma에서 프레임 투명도 50% → --interaction-weight 0.5
 */
export type CheckboxState = "unchecked" | "checked" | "in-progress";

type CheckboxProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role" | "aria-checked"> & {
  state?: CheckboxState;
  /** Checked 상태의 채움 색. 시맨틱 컬러 변수를 넘긴다. 예: "var(--denotives-violet)" */
  color?: string;
  /** 스크린리더용 이름 */
  label: string;
};

export function Checkbox({
  state = "unchecked",
  color = "var(--primary-normal)",
  label,
  className,
  style,
  type = "button",
  ...rest
}: CheckboxProps) {
  return (
    <button
      type={type}
      role="checkbox"
      aria-checked={state === "checked" ? true : state === "in-progress" ? "mixed" : false}
      aria-label={label}
      style={{ ...style, ["--checkbox-color" as string]: color }}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center py-3xs",
        "[--interaction-inset:calc(-1*var(--space-2xs))_calc(-1*(var(--space-2xs)+var(--space-3xs)))] [--interaction-radius:var(--radius-full)] [--interaction-weight:0.5]",
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          "relative flex size-checkbox-sm items-center justify-center rounded-sm",
          state === "unchecked" && "border-checkbox border-line-normal",
          state === "checked" && "bg-[var(--checkbox-color)]",
        )}
      >
        {state === "in-progress" && (
          <span className="absolute inset-0 rounded-sm bg-primary-normal opacity-[var(--opacity-52)]" />
        )}
        {state === "checked" && (
          <Icon name="check" className="relative size-icon-xs text-static-white" />
        )}
        {state === "in-progress" && (
          <Icon name="dot-horizontal" className="relative size-icon-xs text-static-white" />
        )}
      </span>
    </button>
  );
}
