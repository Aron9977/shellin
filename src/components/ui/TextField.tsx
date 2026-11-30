import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * TextField (Figma: TextField, 21:43878)
 * variant 속성: Variant = Truncate | Wrap | Underline, Error, Disable, Input, Active, Size = 40px | 32px
 * Home에서 쓰는 Variant=Truncate, Size=32px, Error/Disable=False만 만든다.
 *   Input(값 있음), Active(포커스)는 실제 입력 상태가 정한다. Home에는 둘 다 False인 모습만 있다.
 *   라운드 radius/md, 안쪽 space/2xs(위아래)·space/xs(왼쪽)·space/sm(오른쪽), 간격 space/xs
 *   앞 아이콘 16 label/alternative, 글자 Label 1/Regular, 안내 문구 label/assistive
 * Figma 레이어 → 코드 (아래에서 위 순서)
 *   Wrapper > Background (Active일 때만 보이는 배경 + 테두리)
 *     Background: Active=True면 fill/alternative, 레이어 74%. Active=False면 없음
 *     Outlined(안쪽 1px): Active=False면 line/neutral, Active=True면 line/strong
 *       Active=True이고 Input=False(비어 있음)면 Background 프레임 전체가 74% → 테두리도 74%
 *   (Figma 칠의 5%·16%·52%는 색 변수 자체의 알파라 따로 곱하지 않는다)
 *   Leading Contents(아이콘), Text(입력) → 위에 relative로
 *   Interaction: Figma TextField에는 없다. 다른 공용 컴포넌트처럼 label/normal 레이어를 맨 위에 깔아 hover·pressed만 보인다
 *   Active = 입력에 포커스(focus-within), Input = 값이 있음(placeholder가 안 보임)
 */
export type TextFieldVariant = "truncate";
export type TextFieldSize = "32px";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  variant?: TextFieldVariant;
  size?: TextFieldSize;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다. 색은 label/alternative를 상속 */
  leadingIcon?: IconName;
  /** 스크린리더용 이름. placeholder만으로는 부족할 때 */
  label?: string;
};

/** Size별 아이콘 크기 (Figma: 40px·32px 모두 16) */
const ICON_SIZE: Record<TextFieldSize, IconSize> = { "32px": 16 };

export function TextField({
  leadingIcon,
  label,
  className,
  variant: _variant,
  size = "32px",
  ...rest
}: TextFieldProps) {
  void _variant;
  return (
    <label
      className={cn(
        "group interaction flex w-full items-center gap-xs rounded-md pt-2xs pb-2xs pl-xs pr-sm",
        "text-label-alternative [--interaction-color:var(--label-normal)]",
        className,
      )}
    >
      {/* Background */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md">
        {/* Background: Active일 때 fill/alternative, 레이어 74% */}
        <span className="absolute inset-0 hidden rounded-md bg-fill-alternative opacity-[var(--opacity-74)] group-focus-within:block" />
        {/* Outlined: 안쪽 1px. Figma 테두리는 안쪽(stroke INSIDE)이라 높이에 더해지지 않는다 → inset ring */}
        <span className="absolute inset-0 rounded-md group-focus-within:group-has-[input:placeholder-shown]:opacity-[var(--opacity-74)]">
          <span
            className={cn(
              "absolute inset-0 rounded-md ring-1 ring-inset",
              "ring-line-neutral group-focus-within:ring-line-strong",
            )}
          />
        </span>
      </span>
      {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE[size]} className="relative" />}
      <input
        aria-label={label}
        className={cn(
          "relative min-w-0 flex-1 truncate bg-transparent py-1 outline-none",
          "typo-label-1-regular text-label-normal placeholder:text-label-assistive",
        )}
        {...rest}
      />
    </label>
  );
}
