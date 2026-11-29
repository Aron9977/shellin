import type { ButtonHTMLAttributes } from "react";
import { IconButton } from "./IconButton";

/**
 * Favorite Button (Figma: Favorite Button, 42:77505)
 * variant 속성: Active = True | False, Size = Small
 *   Icon Button(Assistive) 안에 별 아이콘 18
 *   Active=True: Icon/Normal/Star_Fill (star-fill), denotives/yellow
 *   Active=False: Icon/Normal/Star (star), label/alternative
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
      icon={active ? "star-fill" : "star"}
      iconClassName={active ? "text-denotives-yellow" : "text-label-alternative"}
      {...rest}
    />
  );
}
