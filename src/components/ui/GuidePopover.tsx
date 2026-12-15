"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { placeBeside, samePlace, tokenPx, type Anchor, type AnchorPlace, type AnchorSide } from "@/lib/anchor-place";
import { IconButton } from "./IconButton";
import { ResourceNumber } from "./ResourceNumber";
import { SolidButton } from "./SolidButton";

/**
 * Guide Popover (Figma Components Library "Popover" 33710:4698, 2026-12-15 가져와 우리 토큰으로 바꿈)
 * 단계별 안내 카드. 코드에 이미 Popover(떠 있는 빈 판)가 있어 코드 이름은 Guide Popover로 둔다 (2026-12-15 사용자 결정).
 * 이전 이름: Coach Mark(2026-12-14 코드 먼저 만든 온보딩 카드). Coach Mark는 이제 라이브러리의 말풍선 넛지다.
 * variant 속성: Title = Single Line | Multi Line(글 길이대로 줄바꿈, prop 없음), Description(있을 때만), Step 수(total)
 *
 *   <GuidePopover title="Tab 키를 눌러 보세요" description="컨트롤과 인박스를 오갈 수 있어요." step={1} total={5}
 *     placement="right" anchor={rect} onClose={skip} subAction="건너뛰기" onSubAction={skip} mainAction="다음" onMainAction={next} />
 *
 * 구조 → 코드
 *   Popover(너비 --size-guide-popover-w 340, background/elevated, radius/sm, Shadow/Large)
 *     > wrapper(위 space/lg, 좌우 space/md, 아래 space/sm, 사이 space/md)
 *         > wrapper(사이 space/sm): 글(Title Body 1/Bold label/normal + Description Label 2/Regular label/neutral, 사이 space/2xs)
 *                                    + 닫기 Icon Button Assistive(x)
 *         > Page Indicator: 오른쪽 끝에 Resource/Number total개 (사이 space/2xs. Figma 5px → 가까운 토큰)
 *     > BTN: Sub Action · Main Action 두 칸 (Alert와 같은 Solid Button Large flush, 사이 line/neutral 세로선)
 *         Sub Action = Tertiary(label/neutral), Main Action = Secondary(primary/normal. 라이브러리의 초록 status/positive 대신 우리 primary)
 *     > tail: 대상 쪽 가장자리에 걸친 꼬리 (space/xs 정사각형을 45도 돌림. Figma 10×6)
 *   Placement = 판이 대상의 어느 쪽에 놓이는지 (Top | Bottom | Left | Right). 꼬리는 그 반대쪽 가장자리에서 대상을 가리킨다
 *     주지 않으면: anchor가 없을 때는 꼬리 없이 판만, anchor가 있을 때는 Bottom
 *   anchor(대상의 화면 좌표)를 주면 body에 fixed로 그려 대상 옆에 놓는다. 안 주면 제자리에 그린다(스토리 격자)
 *     대상과 판 사이 space/xs, 화면 가장자리와 space/xs 이상. 고른 쪽에 자리가 없으면 반대쪽. 꼬리는 대상의 가운데를 따라간다
 *   나타날 때 animate-panel-enter. 위치만 바뀔 때는 다시 나타나지 않는다
 * 뒤 화면은 그대로 조작할 수 있다 (판만 포인터를 받는다)
 */
export type GuidePopoverPlacement = AnchorSide;
export type GuidePopoverAnchor = Anchor;

type GuidePopoverProps = {
  /** Figma Title. 길면 여러 줄 */
  title: string;
  /** Figma Description. 주면 보인다 */
  description?: string;
  /** 지금 단계 (1부터). total과 함께 주면 번호 줄(Page Indicator)이 보인다 */
  step?: number;
  /** 단계 수 = 번호 개수 */
  total?: number;
  /** 판이 대상의 어느 쪽에 놓이는지 → 꼬리 방향 */
  placement?: GuidePopoverPlacement;
  /** 대상의 화면 좌표. 주면 fixed로 그 옆에, 안 주면 제자리에 */
  anchor?: GuidePopoverAnchor | null;
  /** 주면 오른쪽 위 닫기(x)가 보인다 */
  onClose?: () => void;
  /** 왼쪽 버튼 글자 (Alert와 같은 이름). subAction·mainAction 중 하나라도 있으면 버튼 줄이 보인다 */
  subAction?: string;
  onSubAction?: () => void;
  /** 오른쪽 버튼 글자 */
  mainAction?: string;
  onMainAction?: () => void;
};

/** 꼬리가 붙는 가장자리(대상 쪽) */
const TAIL_EDGE: Record<GuidePopoverPlacement, string> = {
  top: "-bottom-2xs -translate-x-1/2",
  bottom: "-top-2xs -translate-x-1/2",
  left: "-right-2xs -translate-y-1/2",
  right: "-left-2xs -translate-y-1/2",
};
/** 제자리에 그릴 때 꼬리는 가장자리 가운데 */
const TAIL_CENTER: Record<GuidePopoverPlacement, string> = { top: "left-1/2", bottom: "left-1/2", left: "top-1/2", right: "top-1/2" };

export function GuidePopover({
  title,
  description,
  step,
  total,
  placement,
  anchor = null,
  onClose,
  subAction,
  onSubAction,
  mainAction,
  onMainAction,
}: GuidePopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<AnchorPlace | null>(null);
  const anchored = anchor !== null;
  const { x, y, width, height } = anchor ?? { x: 0, y: 0, width: 0, height: 0 };
  const preferred = placement ?? "bottom";

  // 대상 좌표·내용·창 크기가 바뀌면 다시 잰다. 값이 같으면 다시 그리지 않는다
  useLayoutEffect(() => {
    if (!anchored) return;
    const update = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const next = placeBeside(panel, { x, y, width, height }, preferred, {
        gap: tokenPx("--space-xs"),
        edge: tokenPx("--space-xs"),
        // 꼬리가 판의 모서리에 걸리지 않게 두는 여백
        inset: tokenPx("--space-md"),
      });
      setPlace((prev) => (samePlace(prev, next) ? prev : next));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [anchored, x, y, width, height, preferred, title, description, step, total, subAction, mainAction]);

  const tailSide = anchored ? (place?.side ?? preferred) : placement;
  const tailStyle: CSSProperties | undefined =
    anchored && place ? (tailSide === "top" || tailSide === "bottom" ? { left: place.tail } : { top: place.tail }) : undefined;
  const showSteps = step !== undefined && total !== undefined && total > 0;
  const double = subAction !== undefined && mainAction !== undefined;

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={title}
      className={cn(
        "pointer-events-auto flex w-[var(--size-guide-popover-w)] animate-panel-enter flex-col rounded-sm bg-background-elevated shadow-large",
        anchored ? "fixed z-40" : "relative",
        // 자리를 재기 전 한 번은 보이지 않게 (왼쪽 위에서 번쩍이지 않도록)
        anchored && !place && "invisible",
      )}
      style={anchored && place ? { left: place.left, top: place.top } : undefined}
    >
      {tailSide && (
        <span
          aria-hidden
          className={cn("absolute size-xs rotate-45 bg-background-elevated", TAIL_EDGE[tailSide], !anchored && TAIL_CENTER[tailSide])}
          style={tailStyle}
        />
      )}
      <div className="relative flex flex-col gap-md px-md pt-lg pb-sm">
        <div className="flex items-start gap-sm">
          <div className="flex min-w-0 flex-1 flex-col gap-2xs break-words">
            <p className="typo-body-1-bold text-label-normal">{title}</p>
            {description && <p className="typo-label-2-regular text-label-neutral">{description}</p>}
          </div>
          {onClose && <IconButton variant="assistive" icon="x" ariaLabel="닫기" onClick={onClose} />}
        </div>
        {showSteps && (
          <div className="flex items-start justify-end gap-2xs" aria-label={`${total}단계 중 ${step}단계`}>
            {Array.from({ length: total }, (_, i) => (
              <ResourceNumber key={i} label={i + 1} selected={i + 1 === step} />
            ))}
          </div>
        )}
      </div>
      {(subAction !== undefined || mainAction !== undefined) && (
        <div className="relative flex w-full items-stretch overflow-clip rounded-b-sm">
          {subAction !== undefined && (
            <SolidButton variant="tertiary" size="large" flush onClick={onSubAction} className={double ? "min-w-0 flex-1 basis-0" : "w-full"}>
              {subAction}
            </SolidButton>
          )}
          {double && <span aria-hidden className="w-hairline shrink-0 bg-line-neutral" />}
          {mainAction !== undefined && (
            <SolidButton variant="secondary" size="large" flush onClick={onMainAction} className={double ? "min-w-0 flex-1 basis-0" : "w-full"}>
              {mainAction}
            </SolidButton>
          )}
        </div>
      )}
    </div>
  );

  if (!anchored) return panel;
  // 부모의 transform·overflow에 갇히지 않게 body에 그린다 (Popover와 같다)
  if (typeof document === "undefined") return null;
  return createPortal(panel, document.body);
}
