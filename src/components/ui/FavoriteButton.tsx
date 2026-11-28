import type { ButtonHTMLAttributes } from "react";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

/**
 * Favorite Button (Figma: Favorite Button, 42:77505)
 * variant 속성: Active = True | False, Size = Small
 *   Icon Button(Assistive) 안에 별 아이콘 18
 *   Active=True: Star_Fill, denotives/yellow
 *   Active=False: Star(외곽선), label/alternative
 */
export type FavoriteButtonSize = "small";

type FavoriteButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  active?: boolean;
  size?: FavoriteButtonSize;
};

export function FavoriteButton({ active = false, size: _size, ...rest }: FavoriteButtonProps) {
  void _size;
  return (
    <IconButton
      variant="assistive"
      label={active ? "중요 표시 해제" : "중요 표시"}
      aria-pressed={active}
      icon={
        active ? (
          <Icon name="star" className="text-denotives-yellow" />
        ) : (
          <Icon name="star-line" className="text-label-alternative" />
        )
      }
      {...rest}
    />
  );
}
