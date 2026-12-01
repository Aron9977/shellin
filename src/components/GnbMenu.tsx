import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { IconName } from "@/icons";
import { IconButton } from "./ui/IconButton";

/**
 * GNB Menu (Figma: GNB Menu, 271:89724)
 * GNB 왼쪽 아이콘 메뉴의 버튼 하나.
 * variant 속성 (PRD 6장): Active = True | False
 * Figma 레이어 (아래 → 위)
 *   GNB Menu: 26×26, 가운데 정렬, 내용 자르기(clip) → 32px 인터랙션 원이 틀 밖으로 나가지 않는다
 *   Background: 26×26, radius/md, Active=True면 fill/strong (False는 채우기 없음)
 *   Icon Button (Variant=Tertiary): 20, 아이콘 label/normal, 인터랙션 32px 원
 */
type GnbMenuProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** Figma "Active" */
  active?: boolean;
  /** Icon Button의 "Icon" — 등록된 아이콘 이름 */
  icon: IconName;
  /** 스크린리더용 이름 */
  label: string;
};

export function GnbMenu({ active = false, icon, label, className, ...rest }: GnbMenuProps) {
  return (
    <div className={cn("relative flex size-gnb-menu shrink-0 items-center justify-center overflow-clip", className)}>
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
        className="relative"
        {...rest}
      />
    </div>
  );
}
