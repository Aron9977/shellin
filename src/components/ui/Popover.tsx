"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

/**
 * Popover (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 기준 위치(anchor) 옆이나 아래에 떠 있는 판.
 * 이 위에 놓이는 것: Task Detail, Task Menu(Menu), Period Picker, Date Picker(Calendar_Small), Avatar 메뉴(Menu),
 *   설정 > 카테고리의 Color Picker
 *   판: background/elevated, 라운드 radius/lg, 그림자 Shadow/Large (Menu Container와 같은 모양)
 *     surface={false}면 판을 그리지 않는다 (안에 Menu처럼 스스로 판을 가진 컴포넌트를 넣을 때)
 *   위치: placement
 *     side  — 기준 오른쪽(넘치면 왼쪽), 위끝을 맞춘다 (투두리스트·타임블록 일정 옆에 뜨는 Task Detail)
 *     below — 기준 아래 왼쪽 끝을 맞춘다(넘치면 위로·왼쪽으로) (버튼 아래 Period Picker, 우클릭 Task Menu)
 *     기준과 판 사이 space/2xs, 화면 가장자리와 space/xs 이상 떨어진다
 *   동작: 바깥을 누르거나 Esc면 onClose. 부모의 transform·overflow에 갇히지 않게 body에 그린다
 *   겹쳐 열기: Popover 안에서 연 Popover(예: Task Detail 안 Date Picker)를 누르는 것은 바깥이 아니다.
 *     Esc는 맨 안쪽 Popover만 닫는다
 */
/**
 * Popover 판 모양: background/elevated, 테두리 line/alternative, radius/lg, Shadow/Large.
 * 떠 있는 판을 따로 그리는 컴포넌트(Coach Mark)도 이 모양을 그대로 쓴다 (2026-12-15)
 */
export const POPOVER_SURFACE = "rounded-lg border border-line-alternative bg-background-elevated shadow-large";
/** 안쪽 Popover들이 자기 판을 바깥 Popover에 알린다 */
const NestedPopovers = createContext<Set<HTMLElement> | null>(null);
export type PopoverAnchor = { left: number; top: number; right: number; bottom: number };

/** 바깥을 눌러 Popover를 닫은 누름(pointerdown)의 timeStamp */
let dismissedAt = -1;
/**
 * 이 누름(pointerdown의 timeStamp)이 떠 있던 Popover를 닫았는지.
 * 팝업이 떠 있을 때 누른 것은 팝업만 닫고 그 아래 동작(예: 시간표 칸을 눌러 일정 만들기)은 하지 않는다 (2026-12-15)
 */
export function dismissedPopover(pressTimeStamp: number | null): boolean {
  return pressTimeStamp !== null && pressTimeStamp === dismissedAt;
}
export type PopoverPlacement = "side" | "below";

type PopoverProps = {
  /** 기준 영역 (화면 좌표). 우클릭 위치처럼 점이면 left=right, top=bottom */
  anchor: PopoverAnchor;
  placement?: PopoverPlacement;
  surface?: boolean;
  onClose?: () => void;
  role?: string;
  ariaLabel?: string;
  children: ReactNode;
};

/** 점(x, y)을 기준 영역으로 */
export function pointAnchor(x: number, y: number): PopoverAnchor {
  return { left: x, top: y, right: x, bottom: y };
}

/** 요소의 화면 영역을 기준으로 */
export function elementAnchor(el: Element): PopoverAnchor {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

/** CSS 변수(px 토큰)를 숫자로 */
function tokenPx(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

export function Popover({
  anchor,
  placement = "below",
  surface = true,
  onClose,
  role = "dialog",
  ariaLabel,
  children: childrenNode,
}: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const parent = useContext(NestedPopovers);
  const children = useRef(new Set<HTMLElement>());
  useEffect(() => {
    const el = ref.current;
    if (!parent || !el) return;
    parent.add(el);
    return () => {
      parent.delete(el);
    };
  }, [parent]);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // 판 크기를 잰 뒤 화면 안에 들어오게 자리를 정한다 (내용이 바뀌어 커져도 다시 잰다)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      const gap = tokenPx("--space-2xs");
      const margin = tokenPx("--space-xs");
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left: number;
      let top: number;
      if (placement === "side") {
        left = anchor.right + gap;
        if (left + w > vw - margin) left = anchor.left - gap - w;
        top = anchor.top;
      } else {
        left = anchor.left;
        if (left + w > vw - margin) left = anchor.right - w;
        top = anchor.bottom + gap;
        if (top + h > vh - margin) top = anchor.top - gap - h;
      }
      left = Math.min(Math.max(margin, left), vw - margin - w);
      top = Math.min(Math.max(margin, top), vh - margin - h);
      setPos((prev) => (prev && prev.left === left && prev.top === top ? prev : { left, top }));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [anchor.left, anchor.top, anchor.right, anchor.bottom, placement]);

  // 바깥 누르기·Esc로 닫기
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (ref.current?.contains(target)) return;
      // 안쪽 Popover를 누른 것은 이 판 안을 누른 것과 같다
      for (const child of children.current) if (child.contains(target)) return;
      // 이 판을 연 버튼(열린 상태: aria-expanded=true)은 그 버튼이 직접 닫는다 (여기서 닫으면 바로 다시 열린다)
      if (target.closest?.('[aria-haspopup][aria-expanded="true"]')) return;
      dismissedAt = e.timeStamp;
      onCloseRef.current?.();
    };
    const onKey = (e: KeyboardEvent) => {
      // 안쪽 Popover가 열려 있으면 그것만 닫힌다
      if (e.key === "Escape" && children.current.size === 0) onCloseRef.current?.();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return createPortal(
    <div
      ref={ref}
      role={role}
      aria-label={ariaLabel}
      // 날짜·시간 입력의 브라우저 기본 달력도 어두운 색으로 (앱 기본 Dark)
      className={cn(
        "fixed z-40 [color-scheme:dark]",
        // 모든 팝업의 외곽선은 line/alternative (2026-12-14)
        surface && POPOVER_SURFACE,
        // 자리를 재기 전에는 숨긴다 (왼쪽 위에서 한 번 깜박이지 않게)
        !pos && "invisible",
      )}
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0 }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <NestedPopovers.Provider value={children.current}>{childrenNode}</NestedPopovers.Provider>
    </div>,
    document.body,
  );
}
