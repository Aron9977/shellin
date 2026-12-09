"use client";

import { useEffect, useRef, type KeyboardEvent, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * Alert (Figma: Alert, 360:80945)
 * 확인이 필요한 일을 묻는 창. 예: 카테고리 삭제, 로그아웃
 * variant 속성 → props
 *   Variant = Single Action | Double Action → variant, Negative → negative, Vertical → vertical (Double Action만)
 *   Title → title, Description → description, Leading Icon → leadingIcon(주면 보임)
 * Figma 레이어
 *   바깥: background/elevated, 라운드 radius/md, 그림자 Shadow/Xlarge, 너비는 내용에 맞추되 최소 320 · 최대 480
 *     (2026-12-09 결정. Figma 원본은 Content 너비 270 고정, 전체 최대 320)
 *   Content: 바깥 너비를 꽉 채우고 글자는 가운데, 좌우·아래 space/lg, 위 15(변수 없음 → space/md 16), 간격 5(변수 없음 → space/2xs 4)
 *     Wrapper(제목 줄): 아이콘 16 + 제목, 간격 space/2xs
 *     Title: Body 2/Bold, label/normal / Description: Label 1/Regular, label/alternative, 가운데 정렬
 *   버튼(Sub Action, Main Action): Solid Button Tertiary·Secondary Large 인스턴스.
 *     코드의 Solid Button에는 Assistive/Small만 있어 Figma 레이어를 여기서 그린다:
 *     높이 48, 좌우 space/xl, fill/normal + 배경 흐림(iOS/Materials/Chrome), 글자 Label 2/Bold
 *     Sub Action 글자 label/neutral (Single Action + Negative면 status/negative)
 *     Main Action 글자 primary/normal (Negative면 status/negative). Color 레이어는 있지만 칠이 꺼져 있어(Figma) 그리지 않는다
 *   Divider: 가로 배치면 버튼 사이 세로 1px, Vertical이면 버튼 사이 가로 1px (line/neutral)
 * 동작: modal이면 [data-alert-anchor] 영역(설정 오른쪽 패널)의 정중앙, 없으면 화면 정중앙에 띄우고 뒤 전체를 overlay/dimmer로 덮는다(body에 그린다). ESC·바깥 클릭으로 닫힌다. 열리면 Main Action(없으면 Sub Action)에 포커스, Tab은 창 안에서 돈다.
 */
export type AlertVariant = "single-action" | "double-action";

type AlertProps = {
  variant?: AlertVariant;
  negative?: boolean;
  vertical?: boolean;
  title: string;
  description?: string;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보인다 */
  leadingIcon?: IconName;
  /** Sub Action 버튼 글자 (Single Action이면 유일한 버튼) */
  subAction: string;
  /** Main Action 버튼 글자 (Double Action만) */
  mainAction?: string;
  onSubAction?: () => void;
  onMainAction?: () => void;
  /** 화면을 덮는 창으로 띄운다. ESC·바깥 클릭 → onClose */
  modal?: boolean;
  onClose?: () => void;
};

const ACTION_CLASS =
  "interaction relative flex h-control-xl items-center justify-center overflow-clip bg-fill-normal px-xl typo-label-2-bold whitespace-nowrap backdrop-blur-[var(--blur-chrome)]";

export function Alert({
  variant = "single-action",
  negative = false,
  vertical = false,
  title,
  description,
  leadingIcon,
  subAction,
  mainAction,
  onSubAction,
  onMainAction,
  modal = false,
  onClose,
}: AlertProps) {
  const double = variant === "double-action";
  const stacked = double && vertical;
  const rootRef = useRef<HTMLDivElement>(null);

  // 띄울 자리: 화면에 [data-alert-anchor]가 있으면(설정 오른쪽 패널 등) 그 영역의 정중앙, 없으면 화면 정중앙
  const [center, setCenter] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    if (!modal) return;
    const anchor = document.querySelector<HTMLElement>("[data-alert-anchor]");
    if (!anchor) return;
    const measure = () => {
      const r = anchor.getBoundingClientRect();
      setCenter({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(anchor);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [modal]);

  // 열리면 Main Action(없으면 Sub Action)에 포커스
  useEffect(() => {
    if (!modal) return;
    const buttons = rootRef.current?.querySelectorAll("button");
    buttons?.[buttons.length - 1]?.focus();
  }, [modal]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!modal) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose?.();
    }
    if (e.key === "Tab") {
      const buttons = Array.from(rootRef.current?.querySelectorAll("button") ?? []);
      if (buttons.length === 0) return;
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.shiftKey ? (i <= 0 ? buttons.length - 1 : i - 1) : (i + 1) % buttons.length;
      buttons[next].focus();
      e.preventDefault();
    }
  };

  const card = (
    <div
      ref={rootRef}
      role={modal ? "alertdialog" : undefined}
      aria-modal={modal || undefined}
      aria-label={title}
      onKeyDown={handleKeyDown}
      className="flex w-fit max-w-[var(--size-alert-max-w)] min-w-[var(--size-alert-min-w)] flex-col overflow-clip rounded-md bg-background-elevated shadow-xlarge"
    >
      <div className="flex w-full flex-col items-center gap-2xs px-lg pt-md pb-lg">
        <div className="flex w-full items-center justify-center gap-2xs">
          {leadingIcon && <Icon name={leadingIcon} size={16} className="text-label-normal" />}
          <p className="typo-body-2-bold text-center text-label-normal">{title}</p>
        </div>
        {description && (
          <p className="w-full break-words text-center typo-label-1-regular text-label-alternative">{description}</p>
        )}
      </div>
      <div className={cn("flex w-full items-stretch", stacked || !double ? "flex-col" : "flex-row")}>
        <button
          type="button"
          onClick={onSubAction}
          className={cn(
            ACTION_CLASS,
            double && !stacked ? "min-w-0 flex-1" : "w-full",
            !double && negative ? "text-status-negative" : "text-label-neutral",
          )}
        >
          {subAction}
        </button>
        {double && (
          <>
            <span aria-hidden className={cn("shrink-0 bg-line-neutral", stacked ? "h-hairline w-full" : "w-hairline")} />
            <button
              type="button"
              onClick={onMainAction}
              className={cn(
                ACTION_CLASS,
                stacked ? "w-full" : "min-w-0 flex-1",
                negative ? "text-status-negative" : "text-primary-normal",
              )}
            >
              {mainAction}
            </button>
          </>
        )}
      </div>
    </div>
  );

  if (!modal) return card;
  // 뒤 전체에 overlay/dimmer. 창은 기준 영역(패널)의 정중앙, 없으면 화면 정중앙.
  // 부모에 transform(예: 나타나는 애니메이션)이 있으면 fixed가 그 안에 갇히므로 body에 그린다
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-dimmer"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {center ? (
        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: center.x, top: center.y }}>
          {card}
        </div>
      ) : (
        card
      )}
    </div>,
    document.body,
  );
}
