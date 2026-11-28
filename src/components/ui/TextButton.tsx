import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Text Button (Figma: Text Button, 7:16087)
 * variant 속성: Variant = Primary | Secondary | Tertiary | Assistive | Underlined, Disable = True | False
 * Home에서 쓰는 조합만 만든다: Variant=Tertiary, Disable=False
 *   높이 24, 위아래 space/3xs, 간격 5, 라운드 radius/md, 글자 Label 1/Bold, 아이콘 14
 *   글자·아이콘 색 label/neutral, 인터랙션은 좌우 3.5px 바깥까지
 */
export type TextButtonVariant = "tertiary";

type TextButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: TextButtonVariant;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function TextButton({
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = "button",
  variant: _variant,
  ...rest
}: TextButtonProps) {
  void _variant;
  return (
    <button
      type={type}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center gap-text-button-gap whitespace-nowrap rounded-md py-3xs",
        "typo-label-1-bold text-label-neutral [&>[aria-hidden]]:size-icon-xs",
        "[--interaction-inset:0_calc(-1*var(--space-text-button-interaction-x))]",
        className,
      )}
      {...rest}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}
