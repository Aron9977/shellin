import { cn } from "@/lib/cn";

/**
 * Avatar (Figma: Avatar, 4:188)
 * variant 속성: Size = Small | Medium | Large | XL | XXL (+ Flag Badge, Line, Icon Badge, Bio)
 * Home에서 쓰는 Size=Medium만 만든다.
 *   32×32 원(radius/full). 사진이 없으면 Resource/Figure(Picture=Default):
 *   배경 fill/normal, 사람 모양 label/assistive
 * Figma 레이어 → 코드 (아래에서 위 순서)
 *   Container > Content > Avatar(사진 또는 Resource/Figure) → <img> 또는 사람 모양 <span>
 *   Interaction: Avatar와 같은 32×32 원, label/normal → interaction 레이어(::after, 맨 위), 라운드 상속
 *   Outlined(Line), Icon Badge: Home에서 꺼져 있어 만들지 않는다
 */
export type AvatarSize = "medium";

type AvatarProps = {
  size?: AvatarSize;
  /** 사진 주소. 없으면 기본 사람 모양 */
  src?: string;
  /** 사진 설명 (스크린리더) */
  alt?: string;
  className?: string;
};

export function Avatar({ src, alt = "", className }: AvatarProps) {
  return (
    <span
      className={cn(
        "interaction inline-flex size-control-md shrink-0 items-center justify-center overflow-clip rounded-full bg-fill-normal [--interaction-color:var(--label-normal)]",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- 사용자 사진 주소가 정해지지 않아 일반 img로 둔다
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        // Resource/Figure (Picture=Default): 아이콘이 아니라 이미지라 public/assets에 둔다. 모양만 마스크로 쓰고 색은 label/assistive
        <span
          aria-hidden
          className="size-control-md bg-label-assistive"
          style={{
            maskImage: "url(/assets/avatar-figure.svg)",
            WebkitMaskImage: "url(/assets/avatar-figure.svg)",
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      )}
    </span>
  );
}
