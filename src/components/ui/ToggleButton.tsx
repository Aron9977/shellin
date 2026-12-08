import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { IconName } from "@/icons";
import { IconButton } from "./IconButton";

/**
 * Toggle Button (Figma: Toggle Button, 271:89724. 이전 이름 GNB Menu, 2026-12-08)
 * 켜고 끄는 아이콘 버튼 하나. GNB 왼쪽 아이콘 메뉴에서 쓴다.
 * variant 속성 (PRD 6장): Active = True | False
 * Figma 레이어 (아래 → 위)
 *   Toggle Button: 26×26, 가운데 정렬, 내용 자르기(clip)
 *   Background: 26×26, radius/md, Active=True면 fill/strong (False는 채우기 없음)
 *   Icon Button (Variant=Tertiary): 20, 아이콘 label/normal.
 *     인터랙션 레이어는 틀과 같은 26×26, 라운드는 Background보다 한 단계 높은 radius/lg (2026-12-08)
 */
type ToggleButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** Figma "Active" */
  active?: boolean;
  /** Icon Button의 "Icon" — 등록된 아이콘 이름 */
  icon: IconName;
  /** 스크린리더용 이름 */
  label: string;
};

export function ToggleButton({ active = false, icon, label, className, ...rest }: ToggleButtonProps) {
  return (
    <div className={cn("relative flex size-toggle-button shrink-0 items-center justify-center overflow-clip", className)}>
      {/* Background */}
      <span
        aria-hidden
        className={cn("pointer-events-none absolute inset-0 rounded-md", active && "bg-fill-strong")}
      />
      <IconButton
        variant="tertiary"
        icon={icon}
        label={label}
        aria-current={active ? "page" : undefined}
        className="relative [--interaction-inset:calc((var(--size-icon-lg)-var(--size-toggle-button))/2)] [--interaction-radius:var(--radius-lg)]"
        {...rest}
      />
    </div>
  );
}
