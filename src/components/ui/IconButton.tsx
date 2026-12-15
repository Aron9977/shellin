import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { OPACITY_CLASS, type Opacity } from "@/lib/opacity";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * Icon Button (Figma: Icon Button, 7:13410)
 * variant 속성: Variant = Floated | Primary | Secondary | Tertiary | Assistive, Disable = True | False
 * 만든 조합: Assistive, Tertiary, Secondary, Floated (Home에서 씀), Primary
 *   Disable=True: 아이콘 label/disable, 누를 수 없음 (설정 화면 GNB의 Drawer)
 *     Floated는 색 버튼이라 버튼 전체를 opacity/43으로 흐리게 한다 (Task Input Disable의 보내기 버튼, 2026-12-10)
 * Opacity (코드 전용, 2026-12-09): Figma 인스턴스에서 버튼 투명도만 낮춘 곳을 prop으로 받는다.
 *   61 = GNB 패널 접기·카테고리 추가, Task Input +·시계, 꺼진 Favorite Toggle / 52 = GNB 도움말 / 28 = Task Item 더보기
 */
export type IconButtonVariant = "primary" | "assistive" | "tertiary" | "secondary" | "floated";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled"> & {
  variant?: IconButtonVariant;
  /** Figma "Disable" — 아이콘 label/disable, 누를 수 없음 */
  disable?: boolean;
  /** 버튼 투명도 (scale 토큰 opacity/* 숫자). 주지 않으면 100% */
  opacity?: Extract<Opacity, 28 | 52 | 61 | 74>;
  /** Figma "Icon" — 등록된 아이콘 이름 (필수). 크기와 색은 variant가 정하고, 아이콘은 버튼 글자색을 상속한다 */
  icon: IconName;
  /** Figma 인스턴스에서 아이콘 색·투명도를 덮어쓴 곳만 (예: Favorite Toggle의 text-denotives-yellow) */
  iconClassName?: string;
  /** 스크린리더용 이름 (아이콘만 있으므로 필수) */
  ariaLabel: string;
};

const VARIANT: Record<IconButtonVariant, { className: string; icon: IconSize; color: string }> = {
  // 24×24, 아이콘 24 label/normal, 인터랙션 40px 원 (label/neutral) = 버튼 바깥 space/xs까지
  primary: {
    className:
      "size-icon-xl rounded-full [--interaction-color:var(--label-neutral)] [--interaction-inset:calc(-1*var(--space-xs))]",
    icon: 24,
    color: "text-label-normal",
  },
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
  // 32×32, 테두리 line/neutral, 라운드 radius/lg, 아이콘 16 label/neutral
  // 인터랙션: 버튼 전체 32×32(테두리 1px까지 덮도록 바깥으로 hairline), 라운드 radius/lg, 색 label/normal(기본값)
  secondary: {
    className:
      "size-control-md rounded-lg border border-line-neutral [--interaction-inset:calc(-1*var(--size-hairline))] [--interaction-radius:var(--radius-lg)]",
    icon: 16,
    color: "text-label-neutral",
  },
  // Figma 레이어 → 코드 (아래에서 위 순서)
  //   Variant=Floated (프레임): 32×32 원(radius/full), 배경 primary/normal, 그림자 → <button> + shadow-floated
  //   Multiple Gradient (Direction=Bottom): 32×32 원, violet 위에 skyblue가 위→아래로 사라짐 → 아래 <span>
  //   Icon: 16, static/white → <Icon> (그라데이션 위에 오도록 relative)
  //   Interaction: 버튼과 같은 32×32 원, 색 label/normal → interaction 레이어(::after, 맨 위), inset 0, 라운드 상속
  floated: {
    className:
      "size-control-md rounded-full bg-primary-normal shadow-floated [--interaction-color:var(--label-normal)]",
    icon: 16,
    color: "text-static-white",
  },
};

export function IconButton({
  variant = "secondary",
  disable = false,
  opacity,
  icon,
  iconClassName,
  ariaLabel,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const v = VARIANT[variant];
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      disabled={disable}
      className={cn(
        "interaction inline-flex shrink-0 items-center justify-center",
        v.className,
        // Disable: 아이콘 label/disable. Floated는 색 버튼이라 버튼 전체를 opacity/43으로 흐리게 한다 (Switch Disable과 같은 값, 2026-12-10)
        disable
          ? variant === "floated"
            ? "cursor-not-allowed text-static-white opacity-[var(--opacity-43)]"
            : "cursor-not-allowed text-label-disable"
          : v.color,
        opacity && OPACITY_CLASS[opacity],
        className,
      )}
      {...rest}
    >
      {variant === "floated" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-clip rounded-full bg-denotives-violet bg-[image:var(--multiple-gradient-bottom)]"
        />
      )}
      <Icon name={icon} size={v.icon} className={cn(variant === "floated" && "relative", iconClassName)} />
    </button>
  );
}
