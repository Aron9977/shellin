"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { cn } from "@/lib/cn";

/**
 * Scroll Bar (Figma: Scroll Bar, 24:51608)
 * variant 속성: Size = Small | Medium, Percent = 100% | 75% | 50% | 25%, Position = Top | Center | Bottom
 * Home에서 쓰는 Size=Small만 만든다.
 *   너비 9 (안쪽 3), 막대 너비 3, radius/full, 채움 fill/strong, 배경 흐림 64, 보일 때 투명도 61%
 *
 * 스크롤 바 공통 규칙 (2026-12-08, CLAUDE.md 작업 규칙)
 *   Figma의 Percent·Position은 시안용이라 props로 두지 않는다. 스크롤하는 요소(target)를 받아 스스로 계산한다.
 *   막대 길이 = 보이는 높이 / 전체 높이 (clientHeight / scrollHeight, 스크롤 깊이)
 *   위치 = scrollTop / (scrollHeight − clientHeight)
 *   내용이 넘치지 않으면 그리지 않는다.
 *   사용자가 스크롤할 때만(휠·터치·키보드·누른 채 끌기) 보이고, 멈추면 SCROLLBAR_HIDE_DELAY 뒤 사라진다.
 *   코드가 옮긴 스크롤(처음 위치 맞추기, scrollTo)과 내용 크기 변화는 다시 재기만 하고 보이게 하지 않는다.
 *   막대 (2026-12-08): 막대 자리(너비 9 × 막대 길이)에 마우스를 올리면 보이고, 막대가 1px 넓어지며(scrollbar-thumb-hover)
 *   인터랙션 레이어가 Hover, 누르고 끄는 동안 Pressed. 막대를 위아래로 끌면 그만큼 스크롤한다.
 *
 * 쓰는 곳의 position: relative 상자 오른쪽 끝에 붙는다 (absolute inset-y-0 right-0).
 * 막대 자리 말고는 누르는 것을 막지 않는다. 위아래 여백 등은 className으로 더한다.
 */
export type ScrollBarSize = "small";

/** 스크롤을 멈춘 뒤 스크롤 바를 숨기기까지 (ms) */
export const SCROLLBAR_HIDE_DELAY = 800;

type ScrollBarProps = {
  size?: ScrollBarSize;
  /** 스크롤하는 요소. 막대 길이·위치를 이 요소의 스크롤로 계산한다 */
  target: RefObject<HTMLElement | null>;
  className?: string;
};

export function ScrollBar({ target, className }: ScrollBarProps) {
  const [metrics, setMetrics] = useState({ percent: 100, position: 0 });
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startTop: number; ratio: number } | null>(null);

  /** 보이게 하고, SCROLLBAR_HIDE_DELAY 뒤 숨긴다 */
  const flash = useCallback(() => {
    setVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setVisible(false), SCROLLBAR_HIDE_DELAY);
  }, []);

  useEffect(() => {
    const el = target.current;
    if (!el) return;

    const measure = () => {
      const max = el.scrollHeight - el.clientHeight;
      const percent = el.scrollHeight && max > 1 ? (el.clientHeight / el.scrollHeight) * 100 : 100;
      const position = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) * 100 : 0;
      setMetrics((prev) => (prev.percent === percent && prev.position === position ? prev : { percent, position }));
    };

    // 사용자가 직접 스크롤했는지: 휠·터치·키보드 직후이거나 포인터를 누르고 있는 동안
    let intentAt = -Infinity;
    let pressed = false;
    const markIntent = () => {
      intentAt = performance.now();
    };
    const onPointerDown = () => {
      pressed = true;
    };
    const onPointerUp = () => {
      pressed = false;
    };

    const onScroll = () => {
      measure();
      if (!pressed && performance.now() - intentAt > SCROLLBAR_HIDE_DELAY) return;
      flash();
    };

    // 내용 크기가 바뀌면 다시 잰다 (스크롤 요소와 그 바로 아래 요소들)
    const resize = new ResizeObserver(measure);
    const observeAll = () => {
      resize.disconnect();
      resize.observe(el);
      for (const child of Array.from(el.children)) resize.observe(child);
      measure();
    };
    const mutation = new MutationObserver(observeAll);
    observeAll();
    mutation.observe(el, { childList: true });

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", markIntent, { passive: true });
    el.addEventListener("touchmove", markIntent, { passive: true });
    el.addEventListener("keydown", markIntent);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", onPointerUp, true);
    return () => {
      clearTimeout(hideTimer.current);
      resize.disconnect();
      mutation.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", markIntent);
      el.removeEventListener("touchmove", markIntent);
      el.removeEventListener("keydown", markIntent);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("pointercancel", onPointerUp, true);
    };
  }, [target, flash]);

  // 막대 끌기: 막대가 움직인 거리 × (스크롤 범위 / 막대가 움직일 수 있는 범위)
  const onThumbDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = target.current;
    const track = trackRef.current;
    if (!el || !track || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const free = track.clientHeight * (1 - metrics.percent / 100);
    const max = el.scrollHeight - el.clientHeight;
    drag.current = { startY: e.clientY, startTop: el.scrollTop, ratio: free > 0 ? max / free : 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onThumbMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = target.current;
    if (!drag.current || !el) return;
    el.scrollTop = drag.current.startTop + (e.clientY - drag.current.startY) * drag.current.ratio;
  };
  const onThumbUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
    flash();
  };

  if (metrics.percent >= 100) return null;
  const height = `${metrics.percent}%`;
  const active = hovered || dragging;
  return (
    <div
      aria-hidden
      data-visible={visible || active}
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 flex w-scrollbar shrink-0 py-3",
        "transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
        visible || active ? "opacity-[var(--opacity-61)]" : "opacity-0",
        className,
      )}
    >
      <div ref={trackRef} className="relative h-full w-full">
        {/* 막대 자리: 너비 9 전체를 잡을 수 있게 하고, 보이는 막대는 가운데 */}
        <div
          className="pointer-events-auto absolute inset-x-0 flex touch-none justify-center"
          style={{ height, top: `calc((100% - ${height}) * ${metrics.position / 100})` }}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => {
            setHovered(false);
            if (!drag.current) flash();
          }}
          onPointerDown={onThumbDown}
          onPointerMove={onThumbMove}
          onPointerUp={onThumbUp}
          onPointerCancel={onThumbUp}
        >
          <span
            data-interaction={dragging ? "pressed" : hovered ? "hover" : undefined}
            className={cn(
              "interaction h-full rounded-full bg-fill-strong backdrop-blur-[var(--blur-chrome)]",
              "transition-[width] duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
              active ? "w-scrollbar-thumb-hover" : "w-scrollbar-thumb",
            )}
          />
        </div>
      </div>
    </div>
  );
}
