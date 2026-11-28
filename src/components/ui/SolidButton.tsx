import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Solid Button (Figma: Solid Button, 홈 화면 "오늘" 버튼 기준)
 * 높이 32, 좌우 12, 라운드 lg, 테두리 line-neutral, 글자 Label 2/Medium
 */
type SolidButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  disable?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function SolidButton({
  disable = false,
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = "button",
  ...rest
}: SolidButtonProps) {
  return (
    <button
      type={type}
      disabled={disable}
      className={cn(
        "interaction inline-flex h-control-md shrink-0 items-center justify-center gap-2xs overflow-clip rounded-lg border border-line-neutral px-sm",
        "typo-label2 font-medium whitespace-nowrap",
        disable ? "cursor-not-allowed text-label-disable" : "text-label-normal",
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
