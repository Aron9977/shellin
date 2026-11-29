import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Icon Button (Figma: Icon Button, 7:13410)
 * variant 속성: Variant = Floated | Primary | Secondary | Tertiary | Assistive, Disable = True | False
 * Home에서 쓰는 조합만 만든다: Assistive, Tertiary, Secondary, Floated (모두 Disable=False)
 */
export type IconButtonVariant = "assistive" | "tertiary" | "secondary" | "floated";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: IconButtonVariant;
  /** 등록된 아이콘 이름 (src/icons). 크기와 기본 색은 variant가 정한다 */
  icon: IconName;
  /** 아이콘 색을 바꿀 때 (예: text-denotives-yellow) */
  iconClassName?: string;
  /** 스크린리더용 이름 (아이콘만 있으므로 필수) */
  label: string;
};

const VARIANT: Record<IconButtonVariant, { className: string; icon: IconSize; color: string }> = {
  // 18×18, 아이콘 label/neutral, 인터랙션 32px 원 (label/neutral)
  assistive: {
    className:
      "size-icon-md rounded-full [--interaction-color:var(--label-neutral)] [--interaction-inset:calc((var(--size-icon-md)-var(--size-control-md))/2)]",
    icon: 18,
    color: "text-label-neutral",
  },
  // 20×20, 아이콘 label/normal, 인터랙션 32px 원 (label/neutral)
  tertiary: {
    className:
      "size-icon-lg rounded-full [--interaction-color:var(--label-neutral)] [--interaction-inset:calc((var(--size-icon-lg)-var(--size-control-md))/2)]",
    icon: 20,
    color: "text-label-normal",
  },
  // 32×32, 테두리 line/neutral, 라운드 radius/lg, 아이콘 16 label/neutral, 인터랙션 라운드 radius/sm
  secondary: {
    className: "size-control-md rounded-lg border border-line-neutral [--interaction-radius:var(--radius-sm)]",
    icon: 16,
    color: "text-label-neutral",
  },
  // 32×32 원, primary/normal 배경, 아이콘 16 static/white, 그림자, 인터랙션은 바깥 8px까지
  floated: {
    className: "size-control-md rounded-full bg-primary-normal shadow-floated [--interaction-inset:calc(-1*var(--space-xs))]",
    icon: 16,
    color: "text-static-white",
  },
};

export function IconButton({
  variant = "secondary",
  icon,
  iconClassName,
  label,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const v = VARIANT[variant];
  return (
    <button
      type={type}
      aria-label={label}
      className={cn("interaction inline-flex shrink-0 items-center justify-center", v.className, className)}
      {...rest}
    >
      <Icon name={icon} size={v.icon} className={iconClassName ?? v.color} />
    </button>
  );
}
