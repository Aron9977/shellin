import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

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
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  leadingIcon?: IconName;
  /** Figma "Trailing Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  trailingIcon?: IconName;
};

/** Size별 아이콘 크기 (Figma: Large 16, Medium 15, Small 14). Home은 Small만 쓴다 */
const ICON_SIZE: Record<SolidButtonSize, IconSize> = { small: 14 };

export function SolidButton({
  disable = false,
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = "button",
  variant: _variant,
  size = "small",
  ...rest
}: SolidButtonProps) {
  void _variant;
  const iconSize = ICON_SIZE[size];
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
      {leadingIcon && <Icon name={leadingIcon} size={iconSize} />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} size={iconSize} />}
    </button>
  );
}
