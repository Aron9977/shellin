import type { ButtonHTMLAttributes, ReactElement } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Solid Button (Figma: Solid Button, 7:14245)
 * variant 속성: Variant, Size, Disable
 * 쓰는 조합만 만든다:
 * - Variant=Assistive, Size=Small (Home): 높이 32, 좌우 space/sm, 라운드 radius/lg, 테두리 line/neutral,
 *   배경 흐림 64 (Disable=False만), 글자 Label 2/Regular, 아이콘 14, 사이 간격 space/2xs.
 *   글자·아이콘 색 label/neutral, Disable=True면 label/disable
 * - Variant=Tertiary, Size=Large (로그인 Google 버튼): 높이 48, 좌우 space/xl, 라운드 radius/lg, 테두리 없음,
 *   배경 fill/normal + 배경 흐림 (Disable=False만), 글자 Body 2/Medium label/neutral, 아이콘 16, 사이 간격 space/6.
 *   Disable=True면 배경 fill/disable, 글자 label/disable
 *
 * 글자: Figma는 모든 조합이 Body 2/Bold(15px)지만 Figma가 잘못돼 있어 코드는 이렇게 둔다 (2026-12-08 사용자 결정):
 *   크기 = Size: Small → Label 2, Large → Body 2
 *   굵기 = Variant: Assistive → Regular, Tertiary → Medium
 *
 * leadingIcon은 등록된 아이콘 이름(IconName) 또는 ReactElement를 받는다.
 * Figma의 Icon/Color/… (예: Icon/Color/Google)는 여러 색이라 currentColor 단색 레지스트리(src/icons)에 넣을 수 없어
 * 그림 요소(<img>)로 넘긴다.
 */
export type SolidButtonVariant = "assistive" | "tertiary";
export type SolidButtonSize = "small" | "large";

type SolidButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: SolidButtonVariant;
  size?: SolidButtonSize;
  disable?: boolean;
  /** Figma "Leading Icon" — 등록된 아이콘 이름 또는 Icon/Color 그림 요소. 주면 보이고, 안 주면 없다 */
  leadingIcon?: IconName | ReactElement;
  /** Figma "Trailing Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  trailingIcon?: IconName;
};

/** Size별 아이콘 크기 (Figma: Large 16, Medium 15, Small 14) */
const ICON_SIZE: Record<SolidButtonSize, IconSize> = { small: 14, large: 16 };

/** Size별 높이·좌우 여백·간격 */
const SIZE_CLASS: Record<SolidButtonSize, string> = {
  small: "h-control-md px-sm gap-2xs",
  large: "h-control-xl px-xl gap-6",
};

/** 글자: 크기는 Size(Small Label 2, Large Body 2), 굵기는 Variant(Assistive Regular, Tertiary Medium) (2026-12-08, Figma와 다름) */
const TEXT_CLASS: Record<SolidButtonSize, Record<SolidButtonVariant, string>> = {
  small: { assistive: "typo-label-2-regular", tertiary: "typo-label-2-medium" },
  large: { assistive: "typo-body-2-regular", tertiary: "typo-body-2-medium" },
};
function textClass(variant: SolidButtonVariant, size: SolidButtonSize) {
  return TEXT_CLASS[size][variant];
}

/** Variant별 테두리·배경·글자색 (Disable 여부에 따라) */
const VARIANT_CLASS: Record<SolidButtonVariant, { enabled: string; disabled: string }> = {
  assistive: {
    enabled: "border border-line-neutral text-label-neutral backdrop-blur-[var(--blur-chrome)]",
    disabled: "border border-line-neutral text-label-disable",
  },
  tertiary: {
    enabled: "bg-fill-normal text-label-neutral backdrop-blur-[var(--blur-chrome)]",
    disabled: "bg-fill-disable text-label-disable",
  },
};

export function SolidButton({
  disable = false,
  leadingIcon,
  trailingIcon,
  className,
  children,
  type = "button",
  variant = "assistive",
  size = "small",
  ...rest
}: SolidButtonProps) {
  const iconSize = ICON_SIZE[size];
  const variantClass = VARIANT_CLASS[variant];
  return (
    <button
      type={type}
      disabled={disable}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center overflow-clip rounded-lg whitespace-nowrap",
        SIZE_CLASS[size],
        textClass(variant, size),
        disable ? cn("cursor-not-allowed", variantClass.disabled) : variantClass.enabled,
        className,
      )}
      {...rest}
    >
      {typeof leadingIcon === "string" ? <Icon name={leadingIcon} size={iconSize} /> : leadingIcon}
      {children}
      {trailingIcon && <Icon name={trailingIcon} size={iconSize} />}
    </button>
  );
}
