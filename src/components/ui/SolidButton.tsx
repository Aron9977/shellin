import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * Solid Button (Figma: Solid Button, 7:14245)
 * variant 속성: Variant, Size, Disable
 * Home에서 쓰는 조합만 만든다: Variant=Assistive, Size=Small, Disable=True | False
 *   높이 32, 좌우 space/sm, 라운드 radius/lg, 테두리 line/neutral, 배경 흐림 64 (Disable=False만)
 *   글자 Label 2/Medium, 아이콘 14, 사이 간격 space/2xs
 *   글자·아이콘 색: label/neutral, Disable=True면 label/disable
 */
export type SolidButtonVariant = "assistive";
export type SolidButtonSize = "small";

type SolidButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: SolidButtonVariant;
  size?: SolidButtonSize;
  disable?: boolean;
  /** 등록된 아이콘 이름 (14) */
  leftIcon?: IconName;
  rightIcon?: IconName;
};

export function SolidButton({
  disable = false,
  leftIcon,
  rightIcon,
  className,
  children,
  type = "button",
  variant: _variant,
  size: _size,
  ...rest
}: SolidButtonProps) {
  void _variant;
  void _size;
  return (
    <button
      type={type}
      disabled={disable}
      className={cn(
        "interaction inline-flex h-control-md shrink-0 items-center justify-center gap-2xs overflow-clip rounded-lg border border-line-neutral px-sm",
        "typo-label-2-medium whitespace-nowrap",
        disable
          ? "cursor-not-allowed text-label-disable"
          : "text-label-neutral backdrop-blur-[var(--blur-chrome)]",
        className,
      )}
      {...rest}
    >
      {leftIcon && <Icon name={leftIcon} size={14} />}
      {children}
      {rightIcon && <Icon name={rightIcon} size={14} />}
    </button>
  );
}
