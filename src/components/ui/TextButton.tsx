import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { OPACITY_CLASS, type Opacity } from "@/lib/opacity";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Text Button (Figma: Text Button, 7:16087)
 * 구조: Text Button > Icon(Leading·Trailing, 있을 때만) + 글자
 * Figma variant 속성: Variant = Primary | Secondary | Tertiary | Assistive | Underlined, Disable = True | False
 * 제품에서 쓰는 Variant만 만든다: Tertiary, Assistive
 *   Tertiary: 위아래 space/3xs, 간격 5, 글자 Label 1/Bold
 *   Assistive: 위아래 space/3, 간격 space/2xs, 글자 Label 2/Medium (GNB 컨트롤 카테고리 필터 "관리", 설정 > 카테고리 "카테고리 추가")
 *   공통: 라운드 radius/md, 아이콘 14, 글자·아이콘 색 label/neutral, 인터랙션은 좌우 3.5px 바깥까지
 *   Disable=True: 글자 label/disable, 누를 수 없음 (설정 > 계정 닉네임 "저장")
 *   Opacity (코드 전용, 2026-12-09): 버튼 투명도만 낮춘 곳. 74 = 설정 > 계정 닉네임 "변경"
 *   Negative (Figma에 아직 없음 → 코드 먼저, Alert의 Negative와 같은 뜻): 글자 status/negative (Task Detail "삭제")
 */
export type TextButtonVariant = "tertiary" | "assistive";

type TextButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: TextButtonVariant;
  /** Figma "Disable" — 글자 label/disable, 누를 수 없음 */
  disable?: boolean;
  /** 글자 status/negative (삭제처럼 되돌릴 수 없는 일) */
  negative?: boolean;
  /** 버튼 투명도 (scale 토큰 opacity/* 숫자). 주지 않으면 100% */
  opacity?: Extract<Opacity, 74>;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  leadingIcon?: IconName;
  /** Figma "Trailing Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다 */
  trailingIcon?: IconName;
  /** 아이콘에만 줄 클래스 (예: Home 카테고리 헤더의 + 아이콘 투명도 52%) */
  iconClassName?: string;
};

/** Variant별 아이콘 크기 (Figma: Primary·Secondary 16, Tertiary·Assistive·Underlined 14) */
const ICON_SIZE: Record<TextButtonVariant, IconSize> = { tertiary: 14, assistive: 14 };

const VARIANT_CLASS: Record<TextButtonVariant, string> = {
  tertiary: "gap-text-button-gap py-3xs typo-label-1-bold",
  assistive: "gap-2xs py-3 typo-label-2-medium",
};

export function TextButton({
  leadingIcon,
  trailingIcon,
  iconClassName,
  className,
  children,
  type = "button",
  variant = "tertiary",
  disable = false,
  negative = false,
  opacity,
  ...rest
}: TextButtonProps) {
  const iconSize = ICON_SIZE[variant];
  return (
    <button
      type={type}
      disabled={disable}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md",
        disable ? "cursor-not-allowed text-label-disable" : negative ? "text-status-negative" : "text-label-neutral",
        VARIANT_CLASS[variant],
        "[--interaction-inset:0_calc(-1*var(--space-text-button-interaction-x))]",
        opacity && OPACITY_CLASS[opacity],
        className,
      )}
      {...rest}
    >
      {leadingIcon && <Icon name={leadingIcon} size={iconSize} className={iconClassName} />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} size={iconSize} className={iconClassName} />}
    </button>
  );
}
