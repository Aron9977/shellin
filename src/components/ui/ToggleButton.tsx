import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { IconName } from "@/icons";
import { IconButton } from "./IconButton";

/**
 * Toggle Button (Figma: 271:89724, Figma 이름은 아직 GNB Menu. 코드 이름은 2026-12-08에 바꿈)
 * 켜고 끄는 아이콘 버튼 하나. GNB 왼쪽 아이콘 메뉴에서 쓴다.
 * variant 속성 (PRD 6장): Active = True | False
 * Figma 레이어 (아래 → 위, 2026-12-08 대조)
 *   Toggle Button: 26×26, 가운데 정렬, radius/md, 내용 자르기(clip)
 *   Icon Button (Variant=Tertiary): 20, 아이콘 label/normal.
 *     Interaction: 32px 원(radius/full, label/neutral). 틀(26, radius/md)에 잘려 보인다
 *   Background: 26×26, radius/md, Active=True면 fill/strong (False는 채우기 없음). Icon Button 위에 덮인다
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
    <div
      className={cn(
        "relative flex size-toggle-button shrink-0 items-center justify-center overflow-clip rounded-md",
        className,
      )}
    >
      <IconButton
        variant="tertiary"
        icon={icon}
        label={label}
        aria-current={active ? "page" : undefined}
        className="relative"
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
