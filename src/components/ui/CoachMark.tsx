"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { NumberButton } from "./NumberButton";
import { SolidButton } from "./SolidButton";
import { POPOVER_SURFACE } from "./Popover";
import { TextButton } from "./TextButton";

/**
 * Coach Mark (2026-12-14, Figma에 아직 없음 → 코드 먼저)
 * 온보딩 안내 말풍선: 대상 옆에 떠서 "지금 해 볼 동작"을 한 줄로 알려 준다.
 * 사용자가 그 동작을 직접 해 보는 방식이라 뒤 화면은 그대로 조작할 수 있다 (판만 포인터를 받는다).
 *
 *   <CoachMark title="Tab 키를 눌러 보세요" description="컨트롤과 인박스를 오갈 수 있어요."
 *     step={1} total={5} placement="right" anchor={rect} onSkip={skip} onNext={next} />
 *
 * 구조 → 코드
 *   Coach Mark > Arrow + Title + Description + Actions(Step · Skip · Next)
 *     판: 너비 --size-coach-mark-w, radius/lg, background/elevated, line/alternative, Shadow/Large, 안쪽 space/sm
 *     Title: Label 1/Bold, label/normal
 *     Step: 아래 줄 왼쪽에 숫자 1…total을 나란히. 숫자마다 Number Button(누를 수 있는 숫자, 2026-12-15):
 *       지금 단계는 Active(fill/strong 칸), 나머지는 Disable(글자 label/alternative). onSelectStep을 주면 눌러 그 단계로 간다
 *     Description: Label 2/Regular, label/alternative. 줄바꿈 문자(\n)로 줄을 나눈다 (끝 카드의 팁 세 줄)
 *     Actions: Text Button Assistive. Step이 없으면 Skip은 왼쪽 끝, Next는 오른쪽 끝. Step이 있으면 Skip·Next 모두 오른쪽.
 *       글자는 skipLabel·nextLabel (기본 건너뛰기·다음, 온보딩 시작 카드 건너뛰기·시작하기. 2026-12-15)
 *       nextVariant="primary"면 Next가 Solid Button Primary · Small (온보딩 단계의 다음·시작하기, 2026-12-15)
 *       onPrev를 주면 Next 왼쪽에 Prev(Solid Button Assistive · Small, 글자 prevLabel 기본 "이전", 2026-12-15). Skip·Prev·Next 사이 space/xs
 *     Arrow: 판과 같은 배경·테두리의 space/xs 정사각형을 45도 돌려 판의 가장자리에 반쯤 걸친다
 *   Placement = 판이 대상의 어느 쪽에 놓이는지 (Top | Bottom | Left | Right). 화살표는 그 반대쪽 가장자리에서 대상을 가리킨다
 *     주지 않으면: anchor가 없을 때는 화살표 없이 판만, anchor가 있을 때는 Bottom
 *   anchor(대상의 화면 좌표)를 주면 body에 fixed로 그려 대상 옆에 놓는다. 안 주면 제자리에 그린다(스토리 격자)
 *     대상과 판 사이 space/xs, 화면 가장자리와 space/xs 이상 떨어진다(화면 안으로 당긴다)
 *     고른 쪽에 자리가 없고 반대쪽에 있으면 반대쪽에 놓는다. 화살표는 대상의 가운데를 따라간다
 *     Highlight=True(기본)면 대상 둘레에 primary/normal 테두리 상자를 같이 그린다 (포인터를 받지 않는다).
 *     모서리는 radius/lg, anchor.radius를 주면 그 값(대상의 모서리를 따라감, 2026-12-15)
 *   나타날 때 animate-panel-enter. 위치만 바뀔 때는 다시 나타나지 않는다
 */
export type CoachMarkPlacement = "top" | "bottom" | "left" | "right";
export type CoachMarkAnchor = { x: number; y: number; width: number; height: number; radius?: number };
export type CoachMarkNextVariant = "text" | "primary";
/** default: 대상 옆 말풍선 | welcome: 온보딩 시작 카드 (Figma 522:80754, 2026-12-15) */
export type CoachMarkVariant = "default" | "welcome";

type CoachMarkProps = {
  /** default | welcome(시작 카드: 로고 · 큰 제목 · 설명 · Skip 아래 Next를 가운데로 쌓는다. Placement·Step은 쓰지 않는다) */
  variant?: CoachMarkVariant;
  title: string;
  description?: string;
  /** 지금 단계 (1부터). total과 함께 주면 "2/5"로 보인다 */
  step?: number;
  total?: number;
  /** 판이 대상의 어느 쪽에 놓이는지 → 화살표 방향 */
  placement?: CoachMarkPlacement;
  /** 대상의 화면 좌표. 주면 fixed로 그 옆에, 안 주면 제자리에 */
  anchor?: CoachMarkAnchor | null;
  /** 대상 둘레의 테두리 상자 (anchor가 있을 때만) */
  highlight?: boolean;
  /** 주면 "건너뛰기"가 보인다 */
  onSkip?: () => void;
  /** 주면 "다음"이 보인다 (동작을 못 하는 사용자가 넘기는 길) */
  onNext?: () => void;
  /** 왼쪽 버튼 글자. 기본 "건너뛰기" */
  skipLabel?: string;
  /** 오른쪽 버튼 글자. 기본 "다음" */
  nextLabel?: string;
  /** 오른쪽 버튼 모양: text(Text Button Assistive, 기본) | primary(Solid Button Primary · Small) */
  nextVariant?: CoachMarkNextVariant;
  /** 숫자(1…total)를 눌렀을 때. 누른 숫자를 받는다 */
  onSelectStep?: (step: number) => void;
  /** 이전: 주면 Next 왼쪽에 Solid Button Assistive · Small */
  onPrev?: () => void;
  /** 이전 버튼 글자. 기본 "이전" */
  prevLabel?: string;
};

/** 화살표가 붙는 가장자리(대상 쪽)와, 대상을 향하는 모서리의 두 변 테두리 */
const ARROW_EDGE: Record<CoachMarkPlacement, string> = {
  top: "-bottom-2xs -translate-x-1/2 border-b border-r",
  bottom: "-top-2xs -translate-x-1/2 border-t border-l",
  left: "-right-2xs -translate-y-1/2 border-t border-r",
  right: "-left-2xs -translate-y-1/2 border-b border-l",
};
/** 제자리에 그릴 때 화살표는 가장자리 가운데 */
const ARROW_CENTER: Record<CoachMarkPlacement, string> = {
  top: "left-1/2",
  bottom: "left-1/2",
  left: "top-1/2",
  right: "top-1/2",
};
const OPPOSITE: Record<CoachMarkPlacement, CoachMarkPlacement> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** CSS 변수(px 토큰)를 숫자로 */
function tokenPx(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, Math.max(min, max)));

/** 잰 결과: 판의 왼쪽 위, 실제로 놓인 쪽, 화살표가 가장자리를 따라 놓일 자리 */
type Position = { left: number; top: number; placement: CoachMarkPlacement; arrow: number };

function computePosition(panel: HTMLElement, anchor: CoachMarkAnchor, preferred: CoachMarkPlacement): Position {
  const gap = tokenPx("--space-xs");
  const edge = tokenPx("--space-xs");
  // 화살표가 판의 둥근 모서리에 걸리지 않게 두는 여백
  const arrowInset = tokenPx("--space-md");
  // offsetWidth·Height는 나타나는 움직임(translate)의 영향을 받지 않는다
  const w = panel.offsetWidth;
  const h = panel.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const room: Record<CoachMarkPlacement, number> = {
    top: anchor.y - edge,
    bottom: vh - (anchor.y + anchor.height) - edge,
    left: anchor.x - edge,
    right: vw - (anchor.x + anchor.width) - edge,
  };
  const need = (p: CoachMarkPlacement) => (p === "top" || p === "bottom" ? h : w) + gap;
  const placement = room[preferred] < need(preferred) && room[OPPOSITE[preferred]] >= need(preferred) ? OPPOSITE[preferred] : preferred;

  const centerX = anchor.x + anchor.width / 2;
  const centerY = anchor.y + anchor.height / 2;
  let left: number;
  let top: number;
  if (placement === "top" || placement === "bottom") {
    left = centerX - w / 2;
    top = placement === "top" ? anchor.y - gap - h : anchor.y + anchor.height + gap;
  } else {
    top = centerY - h / 2;
    left = placement === "left" ? anchor.x - gap - w : anchor.x + anchor.width + gap;
  }
  left = clamp(left, edge, vw - w - edge);
  top = clamp(top, edge, vh - h - edge);
  const arrow =
    placement === "top" || placement === "bottom"
      ? clamp(centerX - left, arrowInset, w - arrowInset)
      : clamp(centerY - top, arrowInset, h - arrowInset);
  return { left: Math.round(left), top: Math.round(top), placement, arrow: Math.round(arrow) };
}

export function CoachMark({
  variant = "default",
  title,
  description,
  step,
  total,
  placement,
  anchor = null,
  highlight = true,
  onSkip,
  onNext,
  skipLabel = "건너뛰기",
  nextLabel = "다음",
  nextVariant = "text",
  onPrev,
  prevLabel = "이전",
  onSelectStep,
}: CoachMarkProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const anchored = anchor !== null;
  const { x, y, width, height, radius } = anchor ?? { x: 0, y: 0, width: 0, height: 0 };
  const preferred = placement ?? "bottom";

  // 대상 좌표·내용·창 크기가 바뀌면 다시 잰다. 값이 같으면 다시 그리지 않는다
  useLayoutEffect(() => {
    if (!anchored) return;
    const update = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const next = computePosition(panel, { x, y, width, height }, preferred);
      setPosition((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.placement === next.placement && prev.arrow === next.arrow
          ? prev
          : next,
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [anchored, x, y, width, height, preferred, title, description, step, total, onSkip, onNext, skipLabel, nextLabel, nextVariant, onPrev, prevLabel, onSelectStep]);

  // 화살표: anchor가 있으면 잰 쪽·자리, 없으면 placement를 줬을 때만 가장자리 가운데
  const arrowPlacement = anchored ? (position?.placement ?? preferred) : placement;
  const arrowStyle: CSSProperties | undefined =
    anchored && position
      ? arrowPlacement === "top" || arrowPlacement === "bottom"
        ? { left: position.arrow }
        : { top: position.arrow }
      : undefined;

  const hasStep = step !== undefined && total !== undefined;
  // Welcome: 온보딩 시작 카드 (Figma 522:80754). 너비 280, 여백 space/xl, 묶음 사이 space/2xl, 모두 가운데.
  // 판은 Popover와 같다 (Figma 모서리 radius/2xl 대신 Popover의 radius/lg, 2026-12-15 사용자 결정)
  if (variant === "welcome") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-auto flex w-[var(--size-coach-mark-w)] animate-panel-enter flex-col items-center gap-2xl p-xl text-center",
          POPOVER_SURFACE,
        )}
      >
        {/* Logo: Figma 525:227861에서 내보낸 SVG (85×20). 고정 그림이라 next/image 최적화가 필요 없다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/onboarding/logo.svg" alt="Shellin" />
        <div className="flex flex-col items-center gap-2xs">
          <p className="typo-title-1-bold text-label-normal">{title}</p>
          {description && <p className="typo-label-2-regular whitespace-pre-line text-label-neutral">{description}</p>}
        </div>
        {(onSkip || onNext) && (
          <div className="flex w-full flex-col items-center gap-sm">
            {onSkip && (
              <TextButton variant="assistive" onClick={onSkip}>
                {skipLabel}
              </TextButton>
            )}
            {onNext && (
              <SolidButton variant="primary" size="medium" className="w-full" onClick={onNext}>
                {nextLabel}
              </SolidButton>
            )}
          </div>
        )}
      </div>
    );
  }
  const panel = (
    <div
      ref={panelRef}
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto flex w-[var(--size-coach-mark-w)] animate-panel-enter flex-col gap-2xs p-sm",
        POPOVER_SURFACE,
        anchored ? "fixed z-40" : "relative",
        // 자리를 재기 전 한 번은 보이지 않게 (왼쪽 위에서 번쩍이지 않도록)
        anchored && !position && "invisible",
      )}
      style={anchored && position ? { left: position.left, top: position.top } : undefined}
    >
      {arrowPlacement && (
        <span
          aria-hidden
          className={cn(
            "absolute size-xs rotate-45 border-line-alternative bg-background-elevated",
            ARROW_EDGE[arrowPlacement],
            !anchored && ARROW_CENTER[arrowPlacement],
          )}
          style={arrowStyle}
        />
      )}
      <p className="typo-label-1-bold text-label-normal">{title}</p>
      {description && <p className="typo-label-2-regular whitespace-pre-line text-label-alternative">{description}</p>}
      {(hasStep || onSkip || onNext || onPrev) && (
        <div className="flex items-center gap-xs pt-2xs">
          {hasStep && (
            <ol aria-label={`${total}단계 중 ${step}단계`} className="flex items-center">
              {Array.from({ length: total }, (_, i) => (
                <li key={i} aria-current={i + 1 === step ? "step" : undefined}>
                  <NumberButton
                    active={i + 1 === step}
                    disable={i + 1 !== step}
                    selected={false}
                    // 캘린더 날짜 칸처럼 버튼으로 쓴다 (Enter·Space로도 누른다)
                    role="button"
                    tabIndex={0}
                    aria-label={`${i + 1}단계`}
                    onClick={() => i + 1 !== step && onSelectStep?.(i + 1)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      if (i + 1 !== step) onSelectStep?.(i + 1);
                    }}
                  >
                    {i + 1}
                  </NumberButton>
                </li>
              ))}
            </ol>
          )}
          {/* 숫자 단계가 없으면 Skip은 왼쪽 끝. 있으면 Skip·Prev·Next 모두 오른쪽 */}
          {onSkip && !hasStep && (
            <TextButton variant="assistive" onClick={onSkip}>
              {skipLabel}
            </TextButton>
          )}
          {(onNext || onPrev || (onSkip && hasStep)) && (
            <div className="ml-auto flex items-center gap-xs">
              {onSkip && hasStep && (
                <TextButton variant="assistive" onClick={onSkip}>
                  {skipLabel}
                </TextButton>
              )}
              {onPrev && (
                <SolidButton variant="assistive" size="small" onClick={onPrev}>
                  {prevLabel}
                </SolidButton>
              )}
              {onNext &&
                (nextVariant === "primary" ? (
                  <SolidButton variant="primary" size="small" onClick={onNext}>
                    {nextLabel}
                  </SolidButton>
                ) : (
                  <TextButton variant="assistive" onClick={onNext}>
                    {nextLabel}
                  </TextButton>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!anchored) return panel;
  // 부모의 transform·overflow에 갇히지 않게 body에 그린다 (Popover와 같다)
  if (typeof document === "undefined") return null;
  return createPortal(
    <>
      {highlight && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-40 rounded-lg border border-primary-normal"
          style={{ left: x, top: y, width, height, borderRadius: radius }}
        />
      )}
      {panel}
    </>,
    document.body,
  );
}
