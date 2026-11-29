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
  | "timeblock-edge"
  | "avatar-figure"
  | "search"
  | "calendar"
  | "grid"
  | "setting"
  | "question"
  | "mini-arrow-down";

type IconProps = {
  name: IconName;
  /** 크기(size-icon-*)와 색(text-*) 유틸리티. 색을 주지 않으면 부모 글자색을 따른다. */
  className?: string;
};

/**
 * Figma에서 내려받은 SVG 아이콘.
 * SVG에서 색을 빼고 모양만 마스크로 써서, 색은 시맨틱 컬러(text-*)로 정한다.
 * 장식용이라 스크린리더에서는 숨긴다.
 */
export function Icon({ name, className }: IconProps) {
  const url = `url(/icons/${name}.svg)`;
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 bg-current", className)}
      style={{
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

/** 흐림 효과처럼 모양이 아니라 그림 자체인 에셋 (timeblock-glow) */
export function IconImage({ name, className }: IconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 고정 크기 SVG라 next/image 최적화가 필요 없다
    <img src={`/icons/${name}.svg`} alt="" aria-hidden className={cn("block shrink-0", className)} />
  );
}
