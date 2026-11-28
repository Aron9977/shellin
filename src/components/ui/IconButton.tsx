import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Icon Button (Figma: Icon Button, 7:13410)
 * variant 속성: Variant = Floated | Primary | Secondary | Tertiary | Assistive, Disable = True | False
 * Home에서 쓰는 조합만 만든다: Assistive, Tertiary, Secondary, Floated (모두 Disable=False)
 */
export type IconButtonVariant = "assistive" | "tertiary" | "secondary" | "floated";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: IconButtonVariant;
  /** 아이콘 요소. 크기와 색은 variant가 정한다. */
  icon: ReactNode;
  /** 스크린리더용 이름 (아이콘만 있으므로 필수) */
  label: string;
};

const variantClass: Record<IconButtonVariant, string> = {
  // 18×18, 아이콘 label/neutral, 인터랙션 32px 원 (label/neutral)
  assistive:
    "size-icon-md rounded-full text-label-neutral [&>span]:size-icon-md [--interaction-color:var(--label-neutral)] [--interaction-inset:calc((var(--size-icon-md)-var(--size-control-md))/2)]",
  // 20×20, 아이콘 label/normal, 인터랙션 32px 원 (label/neutral)
  tertiary:
    "size-icon-lg rounded-full text-label-normal [&>span]:size-icon-lg [--interaction-color:var(--label-neutral)] [--interaction-inset:calc((var(--size-icon-lg)-var(--size-control-md))/2)]",
  // 32×32, 테두리 line/neutral, 라운드 radius/lg, 아이콘 16 label/neutral, 인터랙션 라운드 radius/sm
  secondary:
    "size-control-md rounded-lg border border-line-neutral text-label-neutral [&>span]:size-icon-sm [--interaction-radius:var(--radius-sm)]",
  // 32×32 원, primary/normal 배경, 아이콘 16 static/white, 그림자, 인터랙션은 바깥 8px까지
  floated:
    "size-control-md rounded-full bg-primary-normal shadow-floated text-static-white [&>span]:size-icon-sm [--interaction-inset:calc(-1*var(--space-xs))]",
};

export function IconButton({
  variant = "secondary",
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
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center",
        variantClass[variant],
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
