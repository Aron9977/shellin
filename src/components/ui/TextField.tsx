import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * TextField (Figma: TextField, 21:43878)
 * variant 속성: Variant = Truncate | Wrap | Underline, Error, Disable, Input, Active, Size = 40px | 32px
 * Home에서 쓰는 Variant=Truncate, Size=32px, Error/Disable=False만 만든다.
 *   Input(값 있음), Active(포커스)는 실제 입력 상태가 정한다. Home에는 둘 다 False인 모습만 있다.
 *   테두리 line/neutral, 라운드 radius/md, 안쪽 space/2xs(위아래)·space/xs(왼쪽)·space/sm(오른쪽), 간격 space/xs
 *   앞 아이콘 16 label/alternative, 글자 Label 1/Regular, 안내 문구 label/assistive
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
        // Figma 테두리는 안쪽(stroke INSIDE)이라 높이에 더해지지 않는다 → border 대신 inset ring
        "relative flex w-full items-center gap-xs rounded-md ring-1 ring-line-neutral ring-inset pt-2xs pb-2xs pl-xs pr-sm",
        "text-label-alternative",
        className,
      )}
    >
      {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE[size]} />}
      <input
        aria-label={label}
        className={cn(
          "min-w-0 flex-1 truncate bg-transparent py-1 outline-none",
          "typo-label-1-regular text-label-normal placeholder:text-label-assistive",
        )}
        {...rest}
      />
    </label>
  );
}
