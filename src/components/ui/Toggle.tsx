"use client";

import { useState, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { IconName } from "@/icons";
import { IconButton } from "./IconButton";

/**
 * Toggle (Figma: 271:89724, Figma 이름은 아직 GNB Menu. 코드 이름 GNB Menu → Toggle Button → Toggle, 2026-12-08)
 * 켜고 끄는 아이콘 버튼 하나. GNB 왼쪽 아이콘 메뉴에서 쓴다.
 * variant 속성 (PRD 6장): Active = True | False
 * Figma 레이어 (아래 → 위, 2026-12-08 대조)
 *   Toggle: 26×26, 가운데 정렬, radius/md, 내용 자르기(clip)
 *   Icon Button (Variant=Tertiary): 20, 아이콘 label/normal.
 *     Interaction: 32px 원(radius/full, label/neutral). 틀(26, radius/md)에 잘려 보인다
 *   Background: 26×26, radius/md, Active=True면 fill/strong (False는 채우기 없음). Icon Button 위에 덮인다
 * 누르면 Active True ↔ False가 바뀐다 (기본 동작, 2026-12-08).
 *   active를 넘기지 않으면 스스로 바꾸고, 넘기면 쓰는 곳이 정한다 (GNB는 activeMenu로 하나만 Active)
 */
type ToggleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled"> & {
  /** Figma "Active". 넘기지 않으면 누를 때마다 스스로 True ↔ False */
  active?: boolean;
  /** Icon Button의 "Icon" — 등록된 아이콘 이름 */
  icon: IconName;
  /** 스크린리더용 이름 */
  ariaLabel: string;
};

export function Toggle({ active: activeProp, icon, ariaLabel, className, onClick, ...rest }: ToggleProps) {
  const [ownActive, setOwnActive] = useState(false);
  const controlled = activeProp !== undefined;
  const active = controlled ? activeProp : ownActive;
  return (
    <div
      className={cn(
        "relative flex size-toggle shrink-0 items-center justify-center overflow-clip rounded-md",
        className,
      )}
    >
      <IconButton
        variant="tertiary"
        icon={icon}
        ariaLabel={ariaLabel}
        aria-current={controlled && active ? "page" : undefined}
        aria-pressed={controlled ? undefined : active}
        className="relative"
        onClick={(e) => {
          if (!controlled) setOwnActive((v) => !v);
          onClick?.(e);
        }}
        {...rest}
      />
      {/* Background: Figma에서 Icon Button 위 레이어. 누르는 것은 막지 않는다 */}
      <span
        aria-hidden
        className={cn("pointer-events-none absolute inset-0 rounded-md", active && "bg-fill-strong")}
      />
    </div>
  );
}
