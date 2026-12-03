import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Avatar (Figma: Avatar, 4:188)
 * variant 속성: Size = Small | Medium | Large | XL | XXL (+ Flag Badge, Line, Icon Badge, Bio)
 * 쓰는 조합만 만든다: Size=Medium(32, Home GNB), Size=XXL(80, 설정 > 계정) + Icon Badge
 *   원(radius/full). 사진이 없으면 Resource/Figure(Picture=Default): 배경 fill/normal, 사람 모양 label/assistive
 * Figma 레이어 → 코드 (아래에서 위 순서)
 *   Container > Content > Avatar(사진 또는 Resource/Figure) → <img> 또는 사람 모양 <span>
 *   Interaction: Avatar와 같은 원, label/normal → interaction 레이어(::after, 맨 위), 라운드 상속
 *   Icon Badge (XXL, 설정 > 계정): 오른쪽 아래 28 원, 바깥으로 space/3xs 나감.
 *     background/alternative + 테두리 line/normal 1px(Figma 0.875, 변수 없음), Icon/Normal/Pen 16 · 74%
 *   Outlined(Line), Flag Badge, Bio: 쓰는 곳이 없어 만들지 않는다
 */
export type AvatarSize = "medium" | "xxl";

type AvatarProps = {
  size?: AvatarSize;
  /** 사진 주소. 없으면 기본 사람 모양 */
  src?: string;
  /** 사진 설명 (스크린리더) */
  alt?: string;
  /** Figma "Icon Badge" — 오른쪽 아래 연필 배지 (사진 바꾸기 등) */
  iconBadge?: boolean;
  className?: string;
};

const SIZE_CLASS: Record<AvatarSize, string> = {
  medium: "size-control-md",
  xxl: "size-6xl",
};

export function Avatar({ size = "medium", src, alt = "", iconBadge = false, className }: AvatarProps) {
  const s = SIZE_CLASS[size];
  return (
    <span className={cn("relative inline-flex shrink-0", s, className)}>
      <span
        className={cn(
          "interaction inline-flex shrink-0 items-center justify-center overflow-clip rounded-full bg-fill-normal [--interaction-color:var(--label-normal)]",
          s,
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- 사용자 사진 주소가 정해지지 않아 일반 img로 둔다
          <img src={src} alt={alt} className="size-full object-cover" />
        ) : (
          // Resource/Figure (Picture=Default): 아이콘이 아니라 이미지라 public/assets에 둔다. 모양만 마스크로 쓰고 색은 label/assistive
          <span
            aria-hidden
            className={cn("bg-label-assistive", s)}
            style={{
              maskImage: "url(/assets/avatar-figure.svg)",
              WebkitMaskImage: "url(/assets/avatar-figure.svg)",
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
            }}
          />
        )}
      </span>
      {iconBadge && (
        <span
          aria-hidden
          className="absolute -right-3xs -bottom-3xs flex size-control-sm items-center justify-center overflow-clip rounded-full border border-line-normal bg-background-alternative text-label-normal"
        >
          <Icon name="pen" size={16} className="opacity-[var(--opacity-74)]" />
        </span>
      )}
    </span>
  );
}
