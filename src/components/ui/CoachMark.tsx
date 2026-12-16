"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/ui/Icon";
import { OPPOSITE_SIDE, placeBeside, samePlace, tokenPx, type Anchor, type AnchorPlace, type AnchorSide } from "@/lib/anchor-place";

/**
 * Coach Mark (Figma Components Library 40182:9383, 2026-12-15 가져와 우리 토큰으로 바꿈)
 * 버튼 등 안내 대상에 붙는 말풍선형 넛지. 새 기능이나 지금 해 볼 동작("Tab", "Enter")을 짧게 가리킨다.
 * (2026-12-14에 코드 먼저 만든 같은 이름의 온보딩 카드는 Guide Popover로 이름을 바꿨다)
 * variant 속성: Color = Neutral | Blue, Tail Side = Bottom | Top | Left | Right, Tail Direction = Start | Center | End, Label
 *   코드 먼저(2026-12-16, Figma에 아직 없음): Leading Icon → leadingIcon (주면 Label 왼쪽에 14 아이콘, 사이 space/2xs. 글자와 같은 색)
 *
 *   <CoachMark label="Tab" tailSide="top" anchor={rect} />
 *
 * 구조 → 코드
 *   Coach Mark(radius/md, 좌우 space/6 · 위아래 space/2xs) > Label(Caption 2/Medium, 한 줄) + Tail
 *   Color: Neutral = inverse/background + inverse/label (다크에서는 밝은 말풍선), Blue = primary/normal + static/white
 *   Tail: 말풍선과 같은 색 space/xs 정사각형을 45도 돌려 Tail Side 가장자리에 반쯤 걸친다
 *     Tail Direction: 그 가장자리의 시작(왼쪽·위) · 가운데 · 끝(오른쪽·아래). 시작·끝은 모서리에서 space/sm
 *   대상 쪽(꼬리 쪽)으로 space/3xs 갔다 돌아오기를 되풀이한다 (--duration-coach-mark-bob). 움직임 줄이기 설정이면 멈춘다
 *   anchor(대상의 화면 좌표, 코드 전용)를 주면 body에 fixed로 그려 대상의 Tail Side 반대쪽에 놓는다.
 *     자리가 없으면 반대쪽으로 뒤집고(Tail Side도 같이), 꼬리는 대상의 가운데를 따라간다 (Figma 설명: 가용 공간에 따라 자동 조정)
 *     꼬리 끝과 대상 사이 space/xs(2026-12-16), 화면 가장자리와 space/xs 이상. 포인터를 받지 않아 대상을 그대로 누를 수 있다
 */
export type CoachMarkColor = "neutral" | "blue";
export type CoachMarkTailSide = AnchorSide;
export type CoachMarkTailDirection = "start" | "center" | "end";

type CoachMarkProps = {
  /** Figma Label: 한 줄 글자 */
  label: string;
  /** Leading Icon (코드 먼저): Label 왼쪽 아이콘. 등록된 이름만 */
  leadingIcon?: IconName;
  /** Figma Color */
  color?: CoachMarkColor;
  /** Figma Tail Side: 꼬리가 붙는 가장자리 (= 대상이 있는 쪽) */
  tailSide?: CoachMarkTailSide;
  /** Figma Tail Direction: 그 가장자리 위 꼬리 자리. anchor가 있으면 대상의 가운데를 따라가 쓰지 않는다 */
  tailDirection?: CoachMarkTailDirection;
  /** 대상의 화면 좌표 (코드 전용). 주면 fixed로 대상 옆에, 안 주면 제자리에 */
  anchor?: Anchor | null;
};

const COLOR: Record<CoachMarkColor, string> = {
  neutral: "bg-inverse-background text-inverse-label",
  blue: "bg-primary-normal text-static-white",
};
/** 꼬리가 붙는 가장자리 */
const TAIL_EDGE: Record<CoachMarkTailSide, string> = {
  top: "-top-2xs -translate-x-1/2",
  bottom: "-bottom-2xs -translate-x-1/2",
  left: "-left-2xs -translate-y-1/2",
  right: "-right-2xs -translate-y-1/2",
};
/** 그 가장자리 위의 자리 (가로 가장자리는 left, 세로 가장자리는 top) */
const TAIL_DIRECTION: Record<"horizontal" | "vertical", Record<CoachMarkTailDirection, string>> = {
  horizontal: { start: "left-sm", center: "left-1/2", end: "left-[calc(100%-var(--space-sm))]" },
  vertical: { start: "top-sm", center: "top-1/2", end: "top-[calc(100%-var(--space-sm))]" },
};
/** 대상 쪽으로 움직이는 방향 */
const BOB: Record<CoachMarkTailSide, CSSProperties> = {
  top: { "--coach-mark-bob-y": "calc(-1 * var(--space-3xs))" } as CSSProperties,
  bottom: { "--coach-mark-bob-y": "var(--space-3xs)" } as CSSProperties,
  left: { "--coach-mark-bob-x": "calc(-1 * var(--space-3xs))" } as CSSProperties,
  right: { "--coach-mark-bob-x": "var(--space-3xs)" } as CSSProperties,
};

export function CoachMark({ label, leadingIcon, color = "neutral", tailSide = "bottom", tailDirection = "start", anchor = null }: CoachMarkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<AnchorPlace | null>(null);
  const anchored = anchor !== null;
  const { x, y, width, height } = anchor ?? { x: 0, y: 0, width: 0, height: 0 };

  useLayoutEffect(() => {
    if (!anchored) return;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      // 말풍선은 대상의 Tail Side 반대쪽에 놓인다 (꼬리가 아래면 말풍선은 대상 위)
      // 꼬리 끝과 대상 사이를 space/xs(8)로 띄운다 (2026-12-16, 이전에는 꼬리 끝이 대상에 닿았다).
      // 꼬리는 space/xs 정사각형을 45도 돌려 가장자리에 반쯤 걸쳤으니 말풍선 밖으로 대각선의 반만큼 나온다
      const tailOut = tokenPx("--space-xs") * Math.SQRT1_2;
      const next = placeBeside(el, { x, y, width, height }, OPPOSITE_SIDE[tailSide], {
        gap: tokenPx("--space-xs") + tailOut,
        edge: tokenPx("--space-xs"),
        inset: tokenPx("--space-xs"),
      });
      setPlace((prev) => (samePlace(prev, next) ? prev : next));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [anchored, x, y, width, height, tailSide, label, leadingIcon]);

  // 놓인 쪽의 반대가 꼬리 쪽
  const side: CoachMarkTailSide = anchored && place ? OPPOSITE_SIDE[place.side] : tailSide;
  const horizontal = side === "top" || side === "bottom";
  const tailStyle: CSSProperties | undefined = anchored && place ? (horizontal ? { left: place.tail } : { top: place.tail }) : undefined;

  const bubble = (
    <div
      ref={ref}
      role="note"
      className={cn(
        "pointer-events-none w-max",
        anchored ? "fixed z-40" : "relative",
        anchored && !place && "invisible",
      )}
      style={anchored && place ? { left: place.left, top: place.top } : undefined}
    >
      <div
        className={cn("relative rounded-md px-6 py-2xs animate-coach-mark-bob motion-reduce:animate-none", COLOR[color])}
        style={BOB[side]}
      >
        <span
          aria-hidden
          className={cn(
            "absolute size-xs rotate-45",
            COLOR[color],
            TAIL_EDGE[side],
            !tailStyle && TAIL_DIRECTION[horizontal ? "horizontal" : "vertical"][tailDirection],
          )}
          style={tailStyle}
        />
        <span className="relative flex items-center gap-2xs whitespace-nowrap typo-caption-2-medium">
          {leadingIcon && <Icon name={leadingIcon} size={14} />}
          {label}
        </span>
      </div>
    </div>
  );

  if (!anchored) return bubble;
  if (typeof document === "undefined") return null;
  return createPortal(bubble, document.body);
}
