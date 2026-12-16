"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { placeBeside, samePlace, tokenPx, type Anchor, type AnchorPlace, type AnchorSide } from "@/lib/anchor-place";
import { IconButton } from "./IconButton";
import { ResourceNumber } from "./ResourceNumber";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Guide Popover (Figma Shellin-Redesign "Popover" 525:228284, 2026-12-15. 처음에는 Components Library 33710:4698로 만들었다가 이 노드에 맞춰 고침)
 * 단계별 안내 카드. 코드에 이미 Popover(떠 있는 빈 판)가 있어 코드 이름은 Guide Popover로 둔다 (2026-12-15 사용자 결정).
 * 이전 이름: Coach Mark(2026-12-14 코드 먼저 만든 온보딩 카드). Coach Mark는 이제 라이브러리의 말풍선 넛지다.
 * variant 속성: Title = Single Line | Multi Line → `title`, description(있을 때만) → `description`, step 6/7(번호 개수) → `total`
 *   Figma의 Title 글자는 variant 이름과 겹쳐 `heading`으로 받는다 (TextField Title → heading과 같다)
 *
 *   <GuidePopover heading="Tab 키를 눌러 보세요" description="컨트롤과 인박스를 오갈 수 있어요." step={1} total={5}
 *     placement="right" anchor={rect} onClose={skip} subAction="건너뛰기" onSubAction={skip} mainAction="다음" onMainAction={next} />
 *
 * 레이어 → 코드
 *   Popover: 너비 --size-guide-popover-w 340, background/elevated, 테두리 line/alternative, radius/xl, Shadow/Large
 *     (2026-12-16 사용자 결정: radius/sm → radius/xl, 테두리 추가)
 *   wrapper: 위 space/lg · 왼쪽 space/lg · 오른쪽 space/md · 아래 space/sm(Multi Line은 위아래 space/lg), 사이 space/lg
 *     (2026-12-16: 글 왼쪽 여백과 번호 줄–글 사이를 한 단계씩 올림. 이전 좌우 space/md, 사이 space/md)
 *     wrapper(사이 space/sm) > wrapper(사이 space/2xs): Title(Single Line Body 1/Bold, Multi Line Label 1/Bold, label/normal)
 *                                                     + description(Label 2/Regular, label/neutral)
 *                            > Icon Button(x 18, opacity/74)
 *     Page Indicator: 오른쪽 끝에 Resource/Number total개, 사이 space/2xs (Figma 5px → 가까운 토큰)
 *   BTN: 우리 Solid Button(Large, flush) 두 칸 + 사이 Divider(line/neutral 세로선). Alert 아래 버튼 줄과 같다 (2026-12-16, 이전에는 직접 그린 버튼)
 *     Sub Action = Solid Button Tertiary, Main Action = Solid Button Secondary. 버튼 한 개면 줄을 꽉 채운다
 *   tail: 10×6 삼각형. 비스듬한 두 변에 판 테두리와 같은 굵기(1px, line/alternative) 선을 긋고, 안은 붙는 자리의 색을 따른다:
 *     판 몸통이면 background/elevated, 버튼 줄이면 그 위에 fill/normal (2026-12-16). 안쪽은 판 테두리 한 줄을 덮어 꼬리와 판이 이어진다.
 *     (2026-12-16: 이전에는 두 삼각형을 1px 어긋나게 겹쳐 선을 만들어, 비스듬한 변의 선이 0.6px쯤으로 얇아져 끊겨 보였다 → SVG 선으로)
 *     Figma는 위 가장자리 left 17에 있다
 *   Tail Direction(Start, Center, End) → `tailDirection` (코드 전용, Coach Mark와 같은 이름, 2026-12-16): anchor 없이 제자리에 그릴 때
 *     꼬리가 가장자리의 어디에 붙는지. Start = 위·왼쪽 끝에서 space/md 안, Center = 가운데, End = 아래·오른쪽 끝에서 space/md 안.
 *     anchor가 있으면 꼬리는 대상의 가운데를 따라가 이 값을 쓰지 않는다. 왼쪽·오른쪽 꼬리가 End면 버튼 줄에 붙는다(fill/normal)
 *   Placement = 판이 대상의 어느 쪽에 놓이는지 (Top | Bottom | Left | Right). 꼬리는 그 반대쪽 가장자리에서 대상을 가리킨다 (코드 전용)
 *     주지 않으면: anchor가 없을 때는 꼬리 없이 판만, anchor가 있을 때는 Bottom
 *   anchor(대상의 화면 좌표, 코드 전용)를 주면 body에 fixed로 그려 대상 옆에 놓는다. 안 주면 제자리에 그린다(스토리 격자)
 *     대상과 판 사이 space/xs, 화면 가장자리와 space/xs 이상. 고른 쪽에 자리가 없으면 반대쪽. 꼬리는 대상의 가운데를 따라간다
 *   나타날 때 animate-panel-enter. 위치만 바뀔 때는 다시 나타나지 않는다
 * 뒤 화면은 그대로 조작할 수 있다 (판만 포인터를 받는다)
 *
 * 코드 먼저 (2026-12-15, Figma에 아직 없음 → PRD 6장)
 *   Variant(Default, Welcome) → `variant`. Welcome = 온보딩 시작 카드(Figma 522:80754): 판은 Guide Popover와 같고(radius/sm, Shadow/Large),
 *     너비 --size-guide-popover-welcome-w 280, 여백 space/xl, 묶음 사이 space/2xl, 모두 가운데.
 *     Shellin 로고 · heading(Title 1/Bold) · description(Label 2/Regular, label/neutral) · subAction(Text Button Assistive) 아래 mainAction(Solid Button Primary · Medium, 판 너비).
 *     꼬리·번호·닫기 없음
 *   onSelectStep(코드 전용): 주면 번호를 눌러 그 단계로 간다. 모양은 Resource/Number 그대로, 누르는 자리에 인터랙션 레이어(원)
 *   mainHighlight(코드 전용, 2026-12-16): Main Action 위 막(::before, 글자색)이 옅어졌다 진해지기를 되풀이해 깜빡이며 눈에 띄게 한다
 *     (animate-guide-popover-blink). 움직임을 줄이면 opacity/16으로 깐 채로 둔다. 온보딩 마지막 시작하기. 이미 깜빡이므로 nudge는 더하지 않는다
 *   nudge(코드 전용, 2026-12-16): 값이 바뀔 때마다 Main Action 위 막이 한 번 반짝인다(animate-guide-popover-nudge). 온보딩 중 카드 밖을 눌렀을 때
 *   Welcome 판: radius/2xl, 테두리 line/alternative (Figma 522:80754 그대로, 2026-12-16 되돌림)
 */
export type GuidePopoverPlacement = AnchorSide;
export type GuidePopoverAnchor = Anchor;
export type GuidePopoverTitle = "single-line" | "multi-line";
export type GuidePopoverVariant = "default" | "welcome";
export type GuidePopoverTailDirection = "start" | "center" | "end";

type GuidePopoverProps = {
  /** Default: 단계 카드 | Welcome: 온보딩 시작 카드 (Figma 522:80754) */
  variant?: GuidePopoverVariant;
  /** Figma Title 글자 */
  heading: string;
  /** Figma Title variant: Single Line(Body 1/Bold) | Multi Line(Label 1/Bold, 위아래 여백 같음) */
  title?: GuidePopoverTitle;
  /** Figma description. 주면 보인다 */
  description?: string;
  /** 지금 단계 (1부터). total과 함께 주면 번호 줄(Page Indicator)이 보인다 */
  step?: number;
  /** 단계 수 = 번호 개수 (Figma step 6/7) */
  total?: number;
  /** 번호를 눌렀을 때 (코드 전용). 주면 번호가 버튼이 된다 */
  onSelectStep?: (step: number) => void;
  /** 판이 대상의 어느 쪽에 놓이는지 → 꼬리 방향 */
  placement?: GuidePopoverPlacement;
  /** anchor 없이 제자리에 그릴 때 꼬리가 가장자리의 어디에 붙는지 (코드 전용, Coach Mark Tail Direction과 같은 이름) */
  tailDirection?: GuidePopoverTailDirection;
  /** 대상의 화면 좌표. 주면 fixed로 그 옆에, 안 주면 제자리에 */
  anchor?: GuidePopoverAnchor | null;
  /** 주면 오른쪽 위 닫기(x)가 보인다 */
  onClose?: () => void;
  /** 왼쪽 버튼 글자 (Figma Sub Action). subAction·mainAction 중 하나라도 있으면 버튼 줄이 보인다 */
  subAction?: string;
  onSubAction?: () => void;
  /** 오른쪽 버튼 글자 (Figma Main Action) */
  mainAction?: string;
  onMainAction?: () => void;
  /** Main Action이 천천히 깜빡이며 눈에 띄게 (코드 전용) */
  mainHighlight?: boolean;
  /** 바뀔 때마다 Main Action이 한 번 반짝인다 (코드 전용. 0이면 반짝이지 않음) */
  nudge?: number;
};

/** 꼬리 자리: 붙는 가장자리 바깥으로 꼬리 높이의 반만큼 (꼬리 상자의 가운데 기준) */
const TAIL_EDGE: Record<GuidePopoverPlacement, string> = {
  top: "top-[calc(100%+var(--space-6)/2)]",
  bottom: "top-[calc(var(--space-6)/-2)]",
  left: "left-[calc(100%+var(--space-6)/2)]",
  right: "left-[calc(var(--space-6)/-2)]",
};
/** 제자리에 그릴 때 가장자리 위의 자리. Start = Figma left 17 (꼬리 가운데 22 ≈ space/md + 꼬리 반), End는 반대 끝에서 같은 거리 */
const TAIL_DIRECTION: Record<"horizontal" | "vertical", Record<GuidePopoverTailDirection, string>> = {
  horizontal: {
    start: "left-[calc(var(--space-md)+var(--space-10)/2)]",
    center: "left-1/2",
    end: "left-[calc(100%-var(--space-md)-var(--space-10)/2)]",
  },
  vertical: {
    start: "top-[calc(var(--space-md)+var(--space-10)/2)]",
    center: "top-1/2",
    end: "top-[calc(100%-var(--space-md)-var(--space-10)/2)]",
  },
};
/** 꼬리(위를 가리키는 삼각형)를 대상 쪽으로 돌린다 */
const TAIL_ROTATE: Record<GuidePopoverPlacement, string> = { top: "rotate-180", bottom: "", left: "rotate-90", right: "-rotate-90" };
/**
 * 꼬리 모양 (위를 가리키는 10×6, 그림 단위 = px). 꼬리 상자는 판 테두리 안쪽에서 재므로 판 테두리 한 줄이 y 5~6에 온다.
 * 밑변(y 6)까지 칠해 그 테두리를 덮고, 비스듬한 두 변에만 판 테두리와 같은 굵기의 선을 긋는다.
 * 선 끝은 테두리 줄 아래(y 6)에서 잘라 판 안으로 삐져나오지 않게 한다
 */
const TAIL_PATH = "M0 6 L5 0 L10 6";

function Tail({
  placement,
  style,
  direction,
  onBar,
}: {
  placement: GuidePopoverPlacement;
  style?: CSSProperties;
  /** 제자리에 그릴 때의 자리 (style이 있으면 쓰지 않는다) */
  direction: GuidePopoverTailDirection | null;
  onBar: boolean;
}) {
  const clip = useId();
  const horizontal = placement === "top" || placement === "bottom";
  return (
    <span
      aria-hidden
      className={cn(
        "absolute h-6 w-10 -translate-x-1/2 -translate-y-1/2",
        TAIL_EDGE[placement],
        direction && TAIL_DIRECTION[horizontal ? "horizontal" : "vertical"][direction],
      )}
      style={style}
    >
      <svg viewBox="0 0 10 6" className={cn("absolute inset-0 size-full overflow-visible", TAIL_ROTATE[placement])}>
        <clipPath id={clip}>
          <rect x="-2" y="-2" width="14" height="8" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <path d={`${TAIL_PATH} Z`} className="fill-background-elevated" />
          {onBar && <path d={`${TAIL_PATH} Z`} className="fill-fill-normal" />}
          <path d={TAIL_PATH} fill="none" className="stroke-line-alternative" style={{ strokeWidth: "var(--size-hairline)" }} />
        </g>
      </svg>
    </span>
  );
}


export function GuidePopover({
  variant = "default",
  heading,
  title = "single-line",
  description,
  step,
  total,
  onSelectStep,
  placement,
  tailDirection = "start",
  anchor = null,
  onClose,
  subAction,
  onSubAction,
  mainAction,
  onMainAction,
  mainHighlight = false,
  nudge = 0,
}: GuidePopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<AnchorPlace | null>(null);
  // 버튼 줄이 시작하는 높이 (판 위에서부터). 왼쪽·오른쪽 꼬리가 버튼 줄 높이에 오면 그 색을 따른다
  const [barTop, setBarTop] = useState<number | null>(null);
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
        // 꼬리 높이만큼 더 띄운다
        gap: tokenPx("--space-xs") + tokenPx("--space-6"),
        edge: tokenPx("--space-xs"),
        // 꼬리가 판의 모서리에 걸리지 않게 두는 여백
        inset: tokenPx("--space-md"),
      });
      setPlace((prev) => (samePlace(prev, next) ? prev : next));
      setBarTop(barRef.current ? barRef.current.offsetTop : null);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [anchored, x, y, width, height, preferred, heading, title, description, step, total, subAction, mainAction]);

  const tailSide = anchored ? (place?.side ?? preferred) : placement;
  const tailStyle: CSSProperties | undefined =
    anchored && place ? (tailSide === "top" || tailSide === "bottom" ? { left: place.tail } : { top: place.tail }) : undefined;
  const showSteps = step !== undefined && total !== undefined && total > 0;
  const hasBar = subAction !== undefined || mainAction !== undefined;
  // 꼬리가 버튼 줄에 붙는지: 아래 가장자리는 늘 버튼 줄, 왼쪽·오른쪽은 꼬리 가운데가 버튼 줄 높이에 올 때
  // (제자리에 그릴 때는 왼쪽·오른쪽 꼬리가 End면 버튼 줄 높이다)
  const sideTail = tailSide === "left" || tailSide === "right";
  const tailOnBar =
    hasBar &&
    (tailSide === "top" ||
      (sideTail && (anchored ? place !== null && barTop !== null && place.tail >= barTop : tailDirection === "end")));
  // Main Action: 계속 깜빡이기(mainHighlight)와 한 번 반짝이기(nudge). nudge가 바뀌면 key가 바뀌어 애니메이션을 처음부터 다시 한다
  // 막은 ::before (::after는 인터랙션 레이어). 평소에는 투명하고, 애니메이션이 투명도만 올렸다 내린다
  const mainClass = (base: string) =>
    cn(
      base,
      (mainHighlight || nudge > 0) && "before:pointer-events-none before:absolute before:inset-0 before:bg-current before:opacity-0",
      mainHighlight
        ? "before:animate-guide-popover-blink motion-reduce:before:animate-none motion-reduce:before:opacity-[var(--opacity-16)]"
        : nudge > 0 && "before:animate-guide-popover-nudge",
    );
  // Welcome: 온보딩 시작 카드 (Figma 522:80754). 제자리에 그린다(가운데에 놓는 것은 쓰는 곳)
  if (variant === "welcome") {
    return (
      <div
        role="dialog"
        aria-label={heading}
        className="pointer-events-auto flex w-[var(--size-guide-popover-welcome-w)] animate-panel-enter flex-col items-center gap-2xl rounded-2xl border border-line-alternative bg-background-elevated p-xl text-center shadow-large"
      >
        {/* Logo: Figma 525:227861에서 내보낸 SVG (85×20). 고정 그림이라 next/image 최적화가 필요 없다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/onboarding/logo.svg" alt="Shellin" />
        <div className="flex flex-col items-center gap-2xs">
          <p className="typo-title-1-bold text-label-normal">{heading}</p>
          {description && <p className="typo-label-2-regular whitespace-pre-line text-label-neutral">{description}</p>}
        </div>
        {(subAction !== undefined || mainAction !== undefined) && (
          <div className="flex w-full flex-col items-center gap-sm">
            {subAction !== undefined && (
              <TextButton variant="assistive" onClick={onSubAction}>
                {subAction}
              </TextButton>
            )}
            {mainAction !== undefined && (
              <SolidButton key={nudge} variant="primary" size="medium" className={mainClass("w-full")} onClick={onMainAction}>
                {mainAction}
              </SolidButton>
            )}
          </div>
        )}
      </div>
    );
  }
  const multi = title === "multi-line";

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={heading}
      className={cn(
        "pointer-events-auto flex w-[var(--size-guide-popover-w)] animate-panel-enter flex-col rounded-xl border border-line-alternative bg-background-elevated shadow-large",
        anchored ? "fixed z-40" : "relative",
        // 자리를 재기 전 한 번은 보이지 않게 (왼쪽 위에서 번쩍이지 않도록)
        anchored && !place && "invisible",
      )}
      style={anchored && place ? { left: place.left, top: place.top } : undefined}
    >
      {tailSide && <Tail placement={tailSide} style={tailStyle} direction={tailStyle ? null : tailDirection} onBar={tailOnBar} />}
      <div className={cn("flex flex-col gap-lg pl-lg pr-md pt-lg", multi ? "pb-lg" : "pb-sm")}>
        <div className="flex items-start gap-sm">
          <div className="flex min-w-0 flex-1 flex-col gap-2xs break-words">
            <p className={cn("whitespace-pre-line text-label-normal", multi ? "typo-label-1-bold" : "typo-body-1-bold")}>{heading}</p>
            {description && <p className="typo-label-2-regular text-label-neutral">{description}</p>}
          </div>
          {onClose && <IconButton variant="assistive" icon="x" ariaLabel="닫기" opacity={74} onClick={onClose} />}
        </div>
        {showSteps && (
          <div className="flex items-start justify-end gap-2xs" aria-label={`${total}단계 중 ${step}단계`}>
            {Array.from({ length: total }, (_, i) =>
              onSelectStep ? (
                <button
                  key={i}
                  type="button"
                  aria-label={`${i + 1}단계`}
                  aria-current={i + 1 === step ? "step" : undefined}
                  onClick={() => i + 1 !== step && onSelectStep(i + 1)}
                  className="interaction rounded-full [--interaction-radius:var(--radius-full)]"
                >
                  <ResourceNumber label={i + 1} selected={i + 1 === step} />
                </button>
              ) : (
                <ResourceNumber key={i} label={i + 1} selected={i + 1 === step} />
              ),
            )}
          </div>
        )}
      </div>
      {hasBar && (
        // 판 테두리(1px) 안쪽 모서리에 맞춰 아래 모서리를 자른다
        <div ref={barRef} className="flex w-full items-stretch overflow-clip rounded-b-[calc(var(--radius-xl)-var(--space-1))]">
          {subAction !== undefined && (
            <SolidButton variant="tertiary" size="large" flush onClick={onSubAction} className={mainAction !== undefined ? "min-w-0 flex-1 basis-0" : "w-full"}>
              {subAction}
            </SolidButton>
          )}
          {subAction !== undefined && mainAction !== undefined && <span aria-hidden className="w-hairline shrink-0 bg-line-neutral" />}
          {mainAction !== undefined && (
            <SolidButton
              key={nudge}
              variant="secondary"
              size="large"
              flush
              onClick={onMainAction}
              className={mainClass(subAction !== undefined ? "min-w-0 flex-1 basis-0" : "w-full")}
            >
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
