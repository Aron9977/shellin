import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Text Button (Figma: Text Button, 7:16087)
 * variant 속성: Variant = Primary | Secondary | Tertiary | Assistive | Underlined, Disable = True | False
 */
export type TextButtonVariant = "primary" | "secondary" | "tertiary" | "assistive" | "underlined";

type TextButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: TextButtonVariant;
  disable?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

const variantClass: Record<TextButtonVariant, string> = {
  // Body 2/Bold, 아이콘 16
  primary:
    "gap-text-button-gap-lg py-3xs rounded-md typo-body2 font-semibold [--interaction-color:var(--primary-normal)] [&_img]:size-icon-sm",
  secondary:
    "gap-text-button-gap-lg py-3xs rounded-md typo-body2 font-semibold [&_img]:size-icon-sm",
  // Label 1/Bold, 아이콘 14
  tertiary:
    "gap-text-button-gap py-3xs rounded-md typo-label1 font-semibold [&_img]:size-icon-xs",
  // Label 2/Medium, 아이콘 14
  assistive:
    "gap-2xs py-text-button-assistive-y rounded-md typo-label2 font-medium [&_img]:size-icon-xs",
  // Label 2/Regular + 밑줄, 아이콘 14
  underlined:
    "gap-2xs py-3xs rounded-md typo-label2 font-normal [&_img]:size-icon-xs",
};

/** 글자색. 비활성일 때는 모두 label-disable로 바꾼다. */
const colorClass: Record<TextButtonVariant, string> = {
  primary: "text-primary-normal",
  secondary: "text-label-normal",
  tertiary: "text-label-neutral",
  assistive: "text-label-neutral",
  underlined: "text-label-alternative",
};

export function TextButton({
  variant = "primary",
  disable = false,
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = "button",
  ...rest
}: TextButtonProps) {
  return (
    <button
      type={type}
      disabled={disable}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center whitespace-nowrap",
        "[--interaction-inset:0_calc(-1*var(--space-text-button-interaction-x))]",
        variantClass[variant],
        disable ? "cursor-not-allowed text-label-disable" : colorClass[variant],
        className,
      )}
      {...rest}
    >
      {leadingIcon}
      {variant === "underlined" ? (
        <span className="border-b border-current pb-3xs">{children}</span>
      ) : (
        children
      )}
      {trailingIcon}
    </button>
  );
}
