"use client";

import { useEffect, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Alert } from "@/components/ui/Alert";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Popup(= Alert) 디자인 시안 A·B·C — Storybook 비교용 (2026-12-06)
 * 실제 Alert 컴포넌트·스토리는 건드리지 않는다. 고른 시안만 나중에 Alert에 옮긴다.
 * props는 Alert와 똑같다 (ComponentProps<typeof Alert>): variant, negative, vertical, title, description,
 *   leadingIcon, subAction, mainAction, onSubAction, onMainAction, modal, onClose, className
 * 토큰만 쓴다 (시맨틱 색, space/radius scale, typo-*, shadow-*, component-values의 size-*)
 */
export type PopupProps = ComponentProps<typeof Alert> & { className?: string };

/* ───────────── 공통: modal로 띄우기 (Alert와 같은 동작: 화면 가운데, overlay/dimmer, Esc·바깥 클릭, 포커스 가두기) ───────────── */
function ModalFrame({ modal, onClose, label, children }: { modal?: boolean; onClose?: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!modal) return;
    const buttons = ref.current?.querySelectorAll("button");
    buttons?.[buttons.length - 1]?.focus();
  }, [modal]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!modal) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose?.();
    }
    if (e.key === "Tab") {
      const buttons = Array.from(ref.current?.querySelectorAll("button") ?? []);
      if (!buttons.length) return;
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
      buttons[e.shiftKey ? (i <= 0 ? buttons.length - 1 : i - 1) : (i + 1) % buttons.length].focus();
      e.preventDefault();
    }
  };
  const card = (
    <div ref={ref} role={modal ? "alertdialog" : undefined} aria-modal={modal || undefined} aria-label={label} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
  if (!modal) return card;
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-dimmer"
      onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      {card}
    </div>,
    document.body,
  );
}

/* ───────────── 시안 A: 정돈 — 지금 Alert 구조(가운데 정렬 + 아래 꽉 찬 버튼 줄)를 유지하고 수치만 우리 결에 맞춘다 ───────────── */
/**
 *   판: background/elevated, radius/lg(12: Menu·Popover·Task Detail과 같은 떠 있는 판), Shadow/Xlarge, 너비 --size-alert-max-w(320)
 *   Content: 위 space/xl, 좌우 space/xl, 아래 space/lg, 가운데 정렬. 제목-본문 space/xs
 *     Title: Body 1/Bold label/strong (아이콘 16 + space/2xs) / Description: Label 1/Regular label/alternative
 *   버튼 줄: 위 hairline line/alternative, 높이 --size-control-xl(48), 배경 없음(판 색 그대로)
 *     Sub: Label 1/Medium label/neutral (Single + Negative면 status/negative) / Main: Label 1/Bold primary/normal (Negative면 status/negative)
 *     가로면 사이 세로 hairline, Vertical이면 위 Main·아래 Sub, 사이 가로 hairline. 글은 줄 길이를 맞춘다(text-balance), 한국어는 단어 단위 줄바꿈
 */
export function PopupProposalA(props: PopupProps) {
  const { variant = "single-action", negative, vertical, title, description, leadingIcon, subAction, mainAction, onSubAction, onMainAction, className } = props;
  const double = variant === "double-action";
  const stacked = double && vertical;
  const action = "interaction flex h-control-xl min-w-0 items-center justify-center px-md whitespace-nowrap";
  return (
    <ModalFrame modal={props.modal} onClose={props.onClose} label={title}>
      <div className={cn("flex w-[var(--size-alert-max-w)] max-w-full flex-col overflow-clip rounded-lg bg-background-elevated shadow-xlarge", className)}>
        <div className="flex flex-col items-center gap-xs px-xl pt-xl pb-lg text-center text-balance">
          <p className="flex items-center justify-center gap-2xs typo-body-1-bold text-label-strong">
            {leadingIcon && <Icon name={leadingIcon} size={16} />}
            {title}
          </p>
          {description && <p className="break-keep typo-label-1-regular text-label-alternative">{description}</p>}
        </div>
        <div className={cn("flex border-t border-line-alternative", stacked ? "flex-col-reverse" : !double ? "flex-col" : "flex-row")}>
          <button
            type="button"
            onClick={onSubAction}
            className={cn(action, "typo-label-1-medium", double && !stacked && "flex-1", !double && negative ? "text-status-negative" : "text-label-neutral")}
          >
            {subAction}
          </button>
          {double && (
            <>
              <span aria-hidden className={cn("shrink-0 bg-line-alternative", stacked ? "h-hairline w-full" : "w-hairline")} />
              <button
                type="button"
                onClick={onMainAction}
                className={cn(action, "typo-label-1-bold", !stacked && "flex-1", negative ? "text-status-negative" : "text-primary-normal")}
              >
                {mainAction}
              </button>
            </>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}

/* ───────────── 시안 B: 카드 버튼 — 왼쪽 정렬 글 + 채운 버튼 두 개 (토스·당근 결) ───────────── */
/**
 *   판: background/elevated, radius/lg, Shadow/Xlarge, 너비 320, 안쪽 space/lg(20)
 *   제목-본문 space/xs, 본문-버튼 space/xl, 왼쪽 정렬
 *     Title: Body 1/Bold label/strong / Description: Label 1/Regular label/alternative
 *   버튼: 높이 --size-control-xl(48), radius/lg, 사이 space/xs. 글자 Sub Label 1/Medium, Main Label 1/Bold (색이 같아도 굵기로 구분)
 *     Sub: fill/normal + label/neutral / Main: primary/normal + static/white. Negative면 Main도 fill/normal + status/negative 글자
 *       (업계는 빨간 면 버튼이 흔하지만, 우리는 위험 동작을 빨간 글자로만 보인다 → 결을 따른다)
 *     Single: 버튼 하나(Main 모양, Negative면 빨강). Vertical: 위 Main, 아래 Sub
 */
export function PopupProposalB(props: PopupProps) {
  const { variant = "single-action", negative, vertical, title, description, leadingIcon, subAction, mainAction, onSubAction, onMainAction, className } = props;
  const double = variant === "double-action";
  const stacked = double && vertical;
  const button = cn(
    "interaction flex h-control-xl min-w-0 shrink-0 items-center justify-center rounded-lg px-md whitespace-nowrap",
    stacked ? "w-full" : "flex-1",
  );
  // 우리 서비스는 위험한 동작을 빨간 글자로 보인다(Alert·Task Detail 삭제·Task Menu 삭제). 빨간 면은 쓰지 않는다
  const strong = negative ? "bg-fill-normal text-status-negative" : "bg-primary-normal text-static-white";
  return (
    <ModalFrame modal={props.modal} onClose={props.onClose} label={title}>
      <div className={cn("flex w-[var(--size-alert-max-w)] max-w-full flex-col gap-xl rounded-lg bg-background-elevated p-lg shadow-xlarge", className)}>
        <div className="flex flex-col gap-xs">
          <p className="flex items-center gap-2xs typo-body-1-bold text-label-strong">
            {leadingIcon && <Icon name={leadingIcon} size={16} />}
            {title}
          </p>
          {description && <p className="break-keep typo-label-1-regular text-label-alternative">{description}</p>}
        </div>
        <div className={cn("flex gap-xs", stacked ? "flex-col-reverse" : "flex-row")}>
          {double ? (
            <>
              <button type="button" onClick={onSubAction} className={cn(button, "bg-fill-normal typo-label-1-medium text-label-neutral")}>
                {subAction}
              </button>
              <button type="button" onClick={onMainAction} className={cn(button, "typo-label-1-bold", strong)}>
                {mainAction}
              </button>
            </>
          ) : (
            <button type="button" onClick={onSubAction} className={cn(button, "typo-label-1-bold", strong)}>
              {subAction}
            </button>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}

/* ───────────── 시안 C: 데스크톱 다이얼로그 — Task Detail·Resource/Action Area와 같은 구조 ───────────── */
/**
 *   판: background/elevated, radius/lg, Shadow/Xlarge, 너비 320
 *   Content: 안쪽 space/lg, 왼쪽 정렬, 제목-본문 space/xs
 *     Title: Body 1/Bold label/strong / Description: Label 1/Regular label/alternative
 *   Action Area: 위 hairline line/alternative, 좌우 space/sm, 오른쪽 정렬, 버튼 사이 space/xs
 *     버튼 누르는 영역은 --size-control-xl(48) 높이, 보이는 모양은 --size-control-md(32) (Solid Button·Text Button 크기)
 *     Sub: Text Button 모양(테두리 없음) Label 2/Medium label/neutral
 *     Main: Solid Button 모양(radius/lg, 테두리 line/neutral, 배경 fill/normal) Label 2/Bold primary/normal (Negative면 status/negative)
 *     Vertical: 버튼을 위아래로 꽉 차게 (Main 위)
 */
export function PopupProposalC(props: PopupProps) {
  const { variant = "single-action", negative, vertical, title, description, leadingIcon, subAction, mainAction, onSubAction, onMainAction, className } = props;
  const double = variant === "double-action";
  const stacked = double && vertical;
  // 버튼 요소는 48 높이(누르는 영역), 인터랙션 레이어는 보이는 32 모양에만: 위아래 (48-32)/2 안쪽
  const hit =
    "interaction flex h-control-xl min-w-0 items-center justify-center whitespace-nowrap [--interaction-inset:var(--space-xs)_0] [--interaction-radius:var(--radius-lg)]";
  const pill = "flex h-control-md w-full items-center justify-center rounded-lg px-sm";
  const mainColor = negative ? "text-status-negative" : "text-primary-normal";
  return (
    <ModalFrame modal={props.modal} onClose={props.onClose} label={title}>
      <div className={cn("flex w-[var(--size-alert-max-w)] max-w-full flex-col overflow-clip rounded-lg bg-background-elevated shadow-xlarge", className)}>
        <div className="flex flex-col gap-xs p-lg">
          <p className="flex items-center gap-2xs typo-body-1-bold text-label-strong">
            {leadingIcon && <Icon name={leadingIcon} size={16} />}
            {title}
          </p>
          {description && <p className="break-keep typo-label-1-regular text-label-alternative">{description}</p>}
        </div>
        <div className={cn("flex border-t border-line-alternative px-sm", stacked ? "flex-col-reverse py-2xs" : "items-center justify-end gap-xs")}>
          {double && (
            <button type="button" onClick={onSubAction} className={cn(hit, stacked && "w-full")}>
              <span className={cn(pill, "typo-label-2-medium text-label-neutral")}>{subAction}</span>
            </button>
          )}
          <button type="button" onClick={double ? onMainAction : onSubAction} className={cn(hit, stacked && "w-full")}>
            <span
              className={cn(
                pill,
                "border border-line-neutral bg-fill-normal typo-label-2-bold",
                double ? mainColor : negative ? "text-status-negative" : "text-label-neutral",
              )}
            >
              {double ? mainAction : subAction}
            </span>
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
