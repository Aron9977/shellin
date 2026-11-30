"use client";

import { useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";

/**
 * Favorite Button (Figma: Favorite Button, 42:77505)
 * variant 속성: Active = True | False, Size = Small
 *   Icon Button(Assistive) 안에 별 아이콘 18
 *   Active=True: Icon/Normal/Star_Fill (star-fill), denotives/yellow, 투명도 100%
 *   Active=False: Icon/Normal/Star (star), label/alternative, 컴포넌트 투명도 61% (opacity/61)
 * 누를 때마다 Active가 True ↔ False로 바뀌고 그 상태로 남는다.
 *   active를 주지 않으면 버튼이 스스로 상태를 기억한다 (처음 값은 defaultActive).
 *   active를 주면 바깥에서 정한 값을 따른다 (예: 일정의 is_starred). 이때는 onActiveChange로 바꾼다.
 */
export type FavoriteButtonSize = "small";

type FavoriteButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** Figma "Active". 주면 바깥에서 정한다 */
  active?: boolean;
  /** active를 주지 않을 때 처음 상태 */
  defaultActive?: boolean;
  /** 눌러서 바뀐 다음 상태 */
  onActiveChange?: (active: boolean) => void;
  size?: FavoriteButtonSize;
};

export function FavoriteButton({
  active: activeProp,
  defaultActive = false,
  onActiveChange,
  onClick,
  size: _size,
  className,
  ...rest
}: FavoriteButtonProps) {
  void _size;
  const [ownActive, setOwnActive] = useState(defaultActive);
  const active = activeProp ?? ownActive;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !active;
    if (activeProp === undefined) setOwnActive(next);
    onActiveChange?.(next);
  };

  return (
    <IconButton
      variant="assistive"
      label={active ? "중요 표시 해제" : "중요 표시"}
      aria-pressed={active}
      icon={active ? "star-fill" : "star"}
      iconClassName={active ? "text-denotives-yellow" : "text-label-alternative"}
      onClick={handleClick}
      className={cn(!active && "opacity-[var(--opacity-61)]", className)}
      {...rest}
    />
  );
}
