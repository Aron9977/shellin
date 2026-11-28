import { cn } from "@/lib/cn";

/** public/icons 에 있는 Figma 아이콘 이름 */
export type IconName =
  | "chevron-left"
  | "chevron-right"
  | "sidebar"
  | "star"
  | "text-button-trailing"
  | "check"
  | "dot-horizontal"
  | "star-line"
  | "star-fill-sm"
  | "hover-trailing"
  | "etc-fill"
  | "plus"
  | "plus-fill"
  | "clock"
  | "arrow-up"
  | "timeblock-glow"
  | "timeblock-edge";

type IconProps = {
  name: IconName;
  /** 크기 유틸리티. 예: size-icon-sm */
  className?: string;
};

/** Figma에서 내려받은 SVG 아이콘. 장식용이라 스크린리더에서는 숨긴다. */
export function Icon({ name, className }: IconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 고정 크기 SVG라 next/image 최적화가 필요 없다
    <img
      src={`/icons/${name}.svg`}
      alt=""
      aria-hidden
      className={cn("block shrink-0", className)}
    />
  );
}
