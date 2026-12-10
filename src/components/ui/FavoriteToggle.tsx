"use client";

import { useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { IconButton } from "./IconButton";

/**
 * Favorite Toggle (Figma: Favorite Toggle, 42:77505, 이전 이름 Favorite Button, 2026-12-08)
 * 구조: Favorite Toggle > Icon Button(Assistive) > Icon (별). 아이콘은 공용 Icon 컴포넌트를 그대로 쓴다
 * variant 속성: Active = True | False, Size = Small
 *   Icon Button(Assistive) 안에 별 아이콘 18
 *   Active=True: Icon/Normal/Star_Fill (star-fill), denotives/yellow, 투명도 100%
 *   Active=False: Icon/Normal/Star (star), label/neutral, 컴포넌트 투명도 61% (opacity/61)
 * 누를 때마다 Active가 True ↔ False로 바뀌고 그 상태로 남는다.
 *   active를 주지 않으면 버튼이 스스로 상태를 기억한다 (처음은 꺼짐).
 *   active를 주면 바깥에서 정한 값을 따른다 (예: 일정의 is_starred). 이때는 onActiveChange로 바꾼다.
 */
export type FavoriteToggleSize = "small";

type FavoriteToggleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled" | "aria-label"> & {
  /** Figma "Active". 주면 바깥에서 정한다 */
  active?: boolean;
  /** 눌러서 바뀐 다음 상태 */
  onActiveChange?: (active: boolean) => void;
  size?: FavoriteToggleSize;
  /** Figma "Disable" — 누를 수 없다. 별은 label/disable (Icon Button Disable 그대로). Task Input Disable에서 쓴다 */
  disable?: boolean;
  /** 스크린리더 이름 (Icon Button의 ariaLabel로 그대로 넘긴다). 주지 않으면 "중요 표시" / "중요 표시 해제" */
  ariaLabel?: string;
};

export function FavoriteToggle({
  active: activeProp,
  onActiveChange,
  onClick,
  size: _size,
  disable = false,
  ariaLabel,
  className,
  ...rest
}: FavoriteToggleProps) {
  void _size;
  const [ownActive, setOwnActive] = useState(false);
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
      ariaLabel={ariaLabel ?? (active ? "중요 표시 해제" : "중요 표시")}
      aria-pressed={active}
      icon={active ? "star-fill" : "star"}
      disable={disable}
      // Disable이면 별 색을 덮지 않는다 (Icon Button의 label/disable 그대로)
      iconClassName={disable ? undefined : active ? "text-denotives-yellow" : "text-label-neutral"}
      onClick={handleClick}
      opacity={active || disable ? undefined : 61}
      className={className}
      {...rest}
    />
  );
}
