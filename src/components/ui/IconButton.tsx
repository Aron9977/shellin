import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Icon Button (Figma: Icon Button, 7:13410)
 * variant 속성: Variant = Floated | Primary | Secondary | Tertiary | Assistive, Disable = True | False
 */
export type IconButtonVariant = "floated" | "primary" | "secondary" | "tertiary" | "assistive";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled"> & {
  variant?: IconButtonVariant;
  disable?: boolean;
  /** 아이콘 요소. 크기는 variant가 정한다. */
  icon: ReactNode;
  /** 스크린리더용 이름 (아이콘만 있으므로 필수) */
  label: string;
};

const variantClass: Record<IconButtonVariant, string> = {
  // 32×32, 원형, primary 배경
  floated:
    "p-xs rounded-full bg-primary-normal shadow-floated [&_img]:size-icon-sm",
  // 24×24, 인터랙션은 바깥 8px까지 원형
  primary:
    "size-icon-xl rounded-full [--interaction-inset:calc(-1*var(--space-xs))] [--interaction-color:var(--label-neutral)] [&_img]:size-icon-xl",
  // 32×32, 테두리, 라운드 lg
  secondary:
    "size-control-md rounded-lg border border-line-neutral [&_img]:size-icon-sm",
  // 20×20, 인터랙션은 32px 원
  tertiary:
    "size-icon-lg rounded-full [--interaction-inset:calc((var(--size-icon-lg)-var(--size-control-md))/2)] [--interaction-color:var(--label-neutral)] [&_img]:size-icon-lg",
  // 18×18, 인터랙션은 32px 원
  assistive:
    "size-icon-md rounded-full [--interaction-inset:calc((var(--size-icon-md)-var(--size-control-md))/2)] [--interaction-color:var(--label-neutral)] [&_img]:size-icon-md",
};

export function IconButton({
  variant = "secondary",
  disable = false,
  icon,
  label,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      disabled={disable}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center",
        variantClass[variant],
        disable && variant === "floated" && "bg-fill-disable shadow-none",
        disable && variant === "secondary" && "border-line-alternative",
        disable && "cursor-not-allowed opacity-[var(--opacity-28)]",
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
