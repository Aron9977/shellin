import { cn } from "@/lib/cn";
import { icons, type IconName } from "@/icons";

export type { IconName } from "@/icons";

/**
 * Icon — src/icons에 등록된 아이콘만 그린다 (Figma Icon/Normal/…)
 * 원본 SVG는 16×16, 색은 currentColor라 부모 글자색(text-* 시맨틱 컬러)을 따른다.
 * size는 아이콘 크기 토큰이 있는 값만 받는다.
 */
export type IconSize = 12 | 14 | 16 | 18 | 20 | 24;

const SIZE_CLASS: Record<IconSize, string> = {
  12: "size-icon-2xs",
  14: "size-icon-xs",
  16: "size-icon-sm",
  18: "size-icon-md",
  20: "size-icon-lg",
  24: "size-icon-xl",
};

type IconProps = {
  name: IconName;
  size?: IconSize;
  /** 색(text-*)·투명도 등. 크기는 size로 정한다 */
  className?: string;
};

export function Icon({ name, size = 16, className }: IconProps) {
  const icon = icons[name];
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={icon.viewBox}
      fill="none"
      className={cn("block shrink-0", SIZE_CLASS[size], className)}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}
