"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * Resize Handle (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 패널 사이 간격(space/xs = panel gap)에 놓는 세로 손잡이. 끌어서 왼쪽 패널 너비를 바꾼다.
 *   보이는 것: 평소엔 없음. 마우스를 올리거나 끄는 동안 가운데 세로선(2px, line/strong, 둥근 끝)
 *   커서 col-resize. 더블클릭 → onReset(기본 너비). 키보드: 포커스 후 ←→로 space/md(16)씩
 *   disable이면 숨고 누를 수 없다 (GNB가 컨트롤 탭일 때)
 * 자리: flex 간격 안에 겹쳐 놓는다. 자기 너비(panel gap)만큼 양옆 음수 여백이라 패널 사이 간격은 그대로다.
 */
type ResizeHandleProps = {
  /** 스크린리더용: 어떤 패널의 너비인지 */
  ariaLabel: string;
  disable?: boolean;
  /** 끌기 시작 */
  onResizeStart?: () => void;
  /** 끌기 시작한 곳에서 움직인 거리(px, 오른쪽 +) */
  onResize?: (dx: number) => void;
  onResizeEnd?: () => void;
  /** 더블클릭: 기본 너비로 */
  onReset?: () => void;
  /** 키보드로 한 번에 움직일 거리 (px) */
  onStep?: (dx: number) => void;
  className?: string;
};

export function ResizeHandle({ ariaLabel, disable = false, onResizeStart, onResize, onResizeEnd, onReset, onStep, className }: ResizeHandleProps) {
  const [dragging, setDragging] = useState(false);
  const start = (e: PointerEvent<HTMLDivElement>) => {
    if (disable || e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const fromX = e.clientX;
    setDragging(true);
    onResizeStart?.();
    const move = (ev: globalThis.PointerEvent) => onResize?.(ev.clientX - fromX);
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setDragging(false);
      onResizeEnd?.();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };
  const step = parseFloat(typeof window === "undefined" ? "16" : getComputedStyle(document.documentElement).getPropertyValue("--space-md")) || 16;
  const handleKey = (e: KeyboardEvent) => {
    if (disable) return;
    if (e.key === "ArrowLeft") onStep?.(-step);
    else if (e.key === "ArrowRight") onStep?.(step);
    else return;
    e.preventDefault();
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={ariaLabel}
      aria-disabled={disable || undefined}
      tabIndex={disable ? -1 : 0}
      onPointerDown={start}
      onDoubleClick={() => !disable && onReset?.()}
      onKeyDown={handleKey}
      className={cn(
        "group relative z-10 -mx-panel-gap flex w-panel-gap shrink-0 justify-center self-stretch outline-none",
        disable ? "pointer-events-none" : "cursor-col-resize",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "my-2xl w-3xs rounded-full bg-line-strong transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
          dragging ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      />
    </div>
  );
}
