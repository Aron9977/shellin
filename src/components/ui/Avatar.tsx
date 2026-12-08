"use client";

import { useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { Menu, type MenuItem } from "./Menu";
import { Popover, elementAnchor, type PopoverAnchor } from "./Popover";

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
 * 메뉴 (코드 전용, 2026-12-08): menu를 켜면 아바타가 버튼이 되고, 누르면 아래에 Popover(판 없음) + Menu(Normal)가 뜬다.
 *   항목은 쓰는 곳마다 달라서 menuItems로 받는다. 고르면 onMenuSelect(value) 후 닫힌다. Esc·바깥 클릭으로 닫힌다
 */
export type AvatarSize = "medium" | "xxl";

type AvatarProps = {
  size?: AvatarSize;
  /** 사진 주소. 없으면 기본 사람 모양 */
  src?: string;
  /** 사진 설명 (스크린리더) */
  alt?: string;
  /** Figma "Icon Badge" — 오른쪽 아래 연필 배지 (사진 바꾸기 등). Size=XXL에서만 보인다 (Medium엔 Figma에 배지가 없다) */
  iconBadge?: boolean;
  /** 누르면 드롭다운 메뉴를 연다 (코드 전용). 끄면 그냥 그림 */
  menu?: boolean;
  /** 메뉴 항목. 쓰는 곳마다 다르다 (예: 설정, 로그아웃) */
  menuItems?: MenuItem[];
  /** 메뉴 항목을 골랐을 때 (항목 value) */
  onMenuSelect?: (value: string) => void;
  className?: string;
};

const SIZE_CLASS: Record<AvatarSize, string> = {
  medium: "size-control-md",
  xxl: "size-6xl",
};

export function Avatar({
  size = "medium",
  src,
  alt = "",
  iconBadge = false,
  menu = false,
  menuItems = [],
  onMenuSelect,
  className,
}: AvatarProps) {
  const s = SIZE_CLASS[size];
  const [menuAnchor, setMenuAnchor] = useState<PopoverAnchor | null>(null);
  const Circle = menu ? "button" : "span";
  // 메뉴가 열린 채 아바타를 누르면: 바깥 클릭으로 먼저 닫히므로, 누를 때 열려 있었으면 다시 열지 않는다
  const openAtPress = useRef(false);
  // 사진을 못 불러오면(주소 만료 등) 기본 모양으로 돌아간다
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src && failedSrc !== src;
  return (
    <span className={cn("relative inline-flex shrink-0", s, className)}>
      <Circle
        {...(menu
          ? {
              type: "button" as const,
              "aria-label": alt || "프로필 메뉴",
              "aria-haspopup": "listbox" as const, // Menu는 listbox·option 역할이다
              "aria-expanded": menuAnchor !== null,
              onPointerDown: () => {
                openAtPress.current = menuAnchor !== null;
              },
              onClick: (e: MouseEvent<HTMLElement>) => {
                const reopen = !openAtPress.current;
                openAtPress.current = false;
                setMenuAnchor(reopen ? elementAnchor(e.currentTarget) : null);
              },
            }
          : {})}
        data-interaction={menuAnchor ? "focused" : undefined}
        className={cn(
          "interaction inline-flex shrink-0 items-center justify-center overflow-clip rounded-full bg-fill-normal [--interaction-color:var(--label-normal)]",
          menu && "cursor-pointer",
          s,
        )}
      >
        {showImage ? (
          // 구글 프로필 사진 등 바깥 주소라 일반 img로 둔다. 구글 사진은 referrer를 보내면 막히는 경우가 있어 보내지 않는다
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(src)}
            className="size-full object-cover"
          />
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
      </Circle>
      {/* Figma: Medium에는 Icon Badge가 없다. 배지 크기(28)는 XXL 기준이라 XXL에서만 그린다 */}
      {iconBadge && size === "xxl" && (
        <span
          aria-hidden
          className="absolute -right-3xs -bottom-3xs flex size-control-sm items-center justify-center overflow-clip rounded-full border border-line-normal bg-background-alternative text-label-normal"
        >
          <Icon name="pen" size={16} className="opacity-[var(--opacity-74)]" />
        </span>
      )}
      {menu && menuAnchor && (
        <Popover anchor={menuAnchor} placement="below" surface={false} role="presentation" onClose={() => setMenuAnchor(null)}>
          <Menu
            searchTab={false}
            autoFocus
            ariaLabel="프로필 메뉴"
            items={menuItems}
            onSelect={(value) => {
              setMenuAnchor(null);
              onMenuSelect?.(value);
            }}
            onClose={() => setMenuAnchor(null)}
            // Popover가 위치를 잡으니 Menu 바깥 위아래 여백은 뺀다 (Task Menu와 같다)
            className="!w-[var(--size-menu-min-w)] !py-0"
          />
        </Popover>
      )}
    </span>
  );
}
