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
 * - Variant=Secondary, Size=Large (Alert의 Main Action, 2026-12-09): Tertiary와 같은 배경(fill/normal + 배경 흐림), 글자 primary/normal.
 *   Figma의 Color 레이어는 칠이 꺼져 있어 그리지 않는다
 * - Variant=Primary (2026-12-14 코드 먼저, 2026-12-15 Figma 7:14246·7:14260·7:14274에 맞춤): 배경 primary/normal 위에 Gradient(오른쪽 아래로 짙은 초록빛),
 *   안쪽 그림자(흰색 20%), 글자 static/white Bold, 인터랙션 레이어 static/white. 판 아래 버튼 줄의 주 동작(Task Detail 저장·추가), 온보딩 다음·시작하기.
 *   Disable=True면 배경 fill/disable, 글자 label/assistive (Figma 그대로)
 * - Size=Medium (2026-12-15, Figma 7:14260): 높이 40(--size-control-lg), 좌우 space/lg, 라운드 radius/lg, 글자 Label 2(Small과 같은 규칙), 아이콘 16.
 *   온보딩 시작 카드의 시작하기(Primary)
 * - Negative (2026-12-09, Figma에 아직 없음 → 코드 먼저): 글자 status/negative. Alert의 삭제 버튼
 * - flush (코드 전용, 2026-12-09): 판에 붙여 쓰는 버튼(Alert 아래 버튼 줄). 모서리가 각지고(판이 자른다) 글자는 Label 2/Bold
 *   (Figma Alert 안의 Solid Button 인스턴스 그대로: 높이 48, 글자 Label 2/Bold)
 *
 * 글자: Figma는 모든 조합이 Body 2/Bold(15px)지만 Figma가 잘못돼 있어 코드는 이렇게 둔다 (2026-12-08 사용자 결정):
 *   크기 = Size: Small·Medium → Label 2, Large → Body 2
 *   굵기 = Variant: Assistive → Regular, Tertiary → Medium, Secondary → Bold
 *
 * leadingIcon은 등록된 아이콘 이름(IconName) 또는 ReactElement를 받는다.
 * Figma의 Icon/Color/… (예: Icon/Color/Google)는 여러 색이라 currentColor 단색 레지스트리(src/icons)에 넣을 수 없어
 * 그림 요소(<img>)로 넘긴다.
 */
export type SolidButtonVariant = "assistive" | "tertiary" | "secondary" | "primary";
export type SolidButtonSize = "small" | "medium" | "large";

type SolidButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: SolidButtonVariant;
  size?: SolidButtonSize;
  disable?: boolean;
  /** 글자 status/negative (삭제 같은 위험한 동작) */
  negative?: boolean;
  /** 판에 붙여 쓴다 (코드 전용): 모서리 없음, 글자 Label 2/Bold. Alert 아래 버튼 줄 */
  flush?: boolean;
  /** Figma "Leading Icon" — 등록된 아이콘 이름 또는 Icon/Color 그림 요소. 주면 보이고, 안 주면 없다 */
  leadingIcon?: IconName | ReactElement;
  /** Figma "Trailing Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  trailingIcon?: IconName;
};

/** Size별 아이콘 크기 (Figma: Large 16, Medium 15, Small 14) */
const ICON_SIZE: Record<SolidButtonSize, IconSize> = { small: 14, medium: 16, large: 16 };

/** Size별 높이·좌우 여백·간격 */
const SIZE_CLASS: Record<SolidButtonSize, string> = {
  small: "h-control-md px-sm gap-2xs",
  medium: "h-control-lg px-lg gap-2xs",
  large: "h-control-xl px-xl gap-6",
};

/** 글자: 크기는 Size(Small Label 2, Large Body 2), 굵기는 Variant(Assistive Regular, Tertiary Medium) (2026-12-08, Figma와 다름) */
const TEXT_CLASS: Record<SolidButtonSize, Record<SolidButtonVariant, string>> = {
  small: { assistive: "typo-label-2-regular", tertiary: "typo-label-2-medium", secondary: "typo-label-2-bold", primary: "typo-label-2-bold" },
  medium: { assistive: "typo-label-2-regular", tertiary: "typo-label-2-medium", secondary: "typo-label-2-bold", primary: "typo-label-2-bold" },
  large: { assistive: "typo-body-2-regular", tertiary: "typo-body-2-medium", secondary: "typo-body-2-bold", primary: "typo-body-2-bold" },
};
function textClass(variant: SolidButtonVariant, size: SolidButtonSize) {
  return TEXT_CLASS[size][variant];
}

/** Variant별 테두리·배경 (Disable 여부에 따라). 글자색은 TEXT_COLOR */
const VARIANT_CLASS: Record<SolidButtonVariant, { enabled: string; disabled: string }> = {
  assistive: {
    enabled: "border border-line-neutral backdrop-blur-[var(--blur-chrome)]",
    disabled: "border border-line-neutral text-label-disable",
  },
  tertiary: {
    enabled: "bg-fill-normal backdrop-blur-[var(--blur-chrome)]",
    disabled: "bg-fill-disable text-label-disable",
  },
  secondary: {
    enabled: "bg-fill-normal backdrop-blur-[var(--blur-chrome)]",
    disabled: "bg-fill-disable text-label-disable",
  },
  // Figma Primary: Color(primary/normal) + Gradient + 안쪽 그림자, 인터랙션 레이어 static/white. Disable은 fill/disable + 글자 label/assistive (2026-12-15)
  primary: {
    enabled: "bg-primary-normal bg-[image:var(--solid-primary-gradient)] shadow-solid-primary [--interaction-color:var(--static-white)]",
    disabled: "bg-fill-disable text-label-assistive",
  },
};

/** Variant별 글자색 (Disable=False). Negative면 status/negative */
const TEXT_COLOR: Record<SolidButtonVariant, string> = {
  assistive: "text-label-neutral",
  tertiary: "text-label-neutral",
  secondary: "text-primary-normal",
  primary: "text-static-white",
};

export function SolidButton({
  disable = false,
  negative = false,
  flush = false,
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
        "interaction inline-flex shrink-0 items-center justify-center overflow-clip whitespace-nowrap",
        !flush && "rounded-lg",
        SIZE_CLASS[size],
        flush ? "typo-label-2-bold" : textClass(variant, size),
        disable
          ? cn("cursor-not-allowed", variantClass.disabled)
          : cn(variantClass.enabled, negative ? "text-status-negative" : TEXT_COLOR[variant]),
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
