"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { GLOW_MAX, GLOW_OPACITY, glowLevel } from "@/lib/scrollGlow";
import { dateParts, yearPrefix } from "@/lib/schedule";
import { TaskList } from "./TaskList";
import { IconButton } from "./ui/IconButton";
import { ScrollBar } from "./ui/ScrollBar";
import { SolidButton } from "./ui/SolidButton";

/**
 * Today Panel (Figma: Today Panel — Home 126:82381)
 *   배경 background/normal, 라운드 radius/2xl
 *   Header: 날짜(Headline/Medium label/strong) + "오늘"(Label 1/Regular label/alternative) · 이전/다음/오늘 버튼
 *     안쪽 space/sm (왼쪽 space/md), 날짜와 "오늘" 사이 space/6, 버튼 사이 space/2xs
 *   보고 있는 날짜가 오늘이면 "오늘" 버튼은 Disable
 * variant 속성: Scroll = True | False (Figma 24:52562, 66:24635)
 *   목록을 내려 일정이 헤더 밑으로 올라가 있으면 True, 맨 위면 False. scroll을 주면 그 상태로 고정한다(스토리용)
 *   True: 헤더 아래 Shadow(어두운 흐린 타원)가 나타나 위로 올라간 일정이 흐려지고, 헤더 아래 선이 그라데이션으로 바뀌며,
 *         헤더 안 왼쪽 아래에 은은한 흰 빛(Header > Gradient)이 켜진다. 빛은 내용 전체가 윗변을 넘는 순간부터
 *         더 넘을수록 16 → 28 → 43 → 52%로 진해지고 그대로 유지된다. 돌아오면 반대로 옅어진다 (lib/scrollGlow.ts)
 *   스크롤 바(61%)는 다른 패널처럼 스크롤하는 동안에만 나타난다. 두 상태 사이는 부드럽게 바뀐다
 *   Gradient(왼쪽 아래 흐린 타원)와 패널 그림자는 두 상태 공통
 *   값은 component-values.css (Today Panel)
 */
type TodayPanelProps = {
  /** 보고 있는 날짜 "2026-10-22" */
  date: string;
  /** 오늘 날짜 */
  today: string;
  categories: Category[];
  /** 그 날짜의 일정 (date가 있는 일정) */
  tasks: Task[];
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  /** 일정의 체크박스를 눌렀을 때 */
  onStatusClick?: (id: string) => void;
  /** 일정의 별을 눌렀을 때 */
  onToggleStar?: (id: string) => void;
  /** Figma "Scroll". 주면 그 상태로 고정, 없으면 목록 스크롤로 정한다 */
  scroll?: boolean;
  className?: string;
};

/** 스크롤을 멈춘 뒤 스크롤 바를 숨기기까지 (ms) — GNB와 같다 */
const SCROLLBAR_HIDE_DELAY = 800;

/** Scroll 상태가 바뀔 때 Shadow·헤더 선이 바뀌는 속도 */
const FADE = "transition-opacity duration-[var(--duration-scrollbar)] ease-out motion-reduce:transition-none";

export function TodayPanel({
  date,
  today,
  categories,
  tasks,
  onPrev,
  onNext,
  onToday,
  onStatusClick,
  onToggleStar,
  scroll: scrollProp,
  className,
}: TodayPanelProps) {
  const { month, date: day } = dateParts(date);
  const isToday = date === today;

  const listRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ percent: 100, position: 0, atStart: true, atEnd: true, glow: 0 });
  const [scrolling, setScrolling] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    // 목록 위 여백(Task List 위쪽 space/md)만큼 올라가면 내용이 윗변을 넘기 시작한다
    const content = el.firstElementChild;
    const padTop = content ? parseFloat(getComputedStyle(content).paddingTop) || 0 : 0;
    const glow = glowLevel(el.scrollTop, padTop);
    setScroll({
      percent: el.scrollHeight ? (el.clientHeight / el.scrollHeight) * 100 : 100,
      position: max > 0 ? (el.scrollTop / max) * 100 : 0,
      atStart: el.scrollTop <= 1,
      atEnd: max <= 1 || el.scrollTop >= max - 1,
      glow,
    });
  }, []);

  const handleScroll = () => {
    measure();
    setScrolling(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setScrolling(false), SCROLLBAR_HIDE_DELAY);
  };
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  useEffect(() => {
    measure();
    const el = listRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [measure, tasks.length, categories.length]);

  // Figma Scroll: 목록이 헤더 밑으로 올라가 있으면 True
  const scrolled = scrollProp ?? !scroll.atStart;
  const showScrollBar = scroll.percent < 100 && (scrolling || scrollProp === true);

  return (
    <section
      data-scroll={scrolled}
      className={cn(
        "relative isolate flex h-full w-today shrink-0 flex-col overflow-clip rounded-2xl bg-background-normal shadow-xlarge",
        className,
      )}
    >
      {/* Gradient: 왼쪽 아래 흐린 타원 (두 상태 공통, 목록 뒤) */}
      <span
        aria-hidden
        className="pointer-events-none absolute -z-10 h-[var(--size-today-gradient-h)] w-[var(--size-today-gradient-w)] rounded-full bg-[var(--color-today-gradient)] opacity-[var(--opacity-22)] blur-[var(--blur-today-gradient)]"
        style={{ left: "var(--space-today-gradient-left)", top: "var(--space-today-gradient-top)" }}
      />

      {/* Header: 목록 위. 아래 0.5px 선 — Scroll=False 단색, True 그라데이션 */}
      <header className="relative z-20 isolate flex items-center justify-between overflow-clip bg-background-normal py-sm pr-sm pl-md">
        {/* Header > Gradient (Scroll=True): 왼쪽 아래 은은한 흰 빛. 글자·버튼 뒤 */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute -z-10 h-[var(--size-today-header-glow-h)] w-[var(--size-today-header-glow-w)] rounded-full bg-fill-disable blur-[var(--blur-today-header-glow)]",
            FADE,
            // scroll을 고정한 스토리에서는 True면 끝 단계(52%)
            GLOW_OPACITY[scrollProp === undefined ? scroll.glow : scrollProp ? GLOW_MAX : 0],
          )}
          style={{ left: "var(--space-today-header-glow-left)", top: "var(--space-today-header-glow-top)" }}
        />
        {/* Header > Gradient 1·2: 왼쪽 위·오른쪽 위 모서리 테두리 빛 (두 상태 공통) */}
        <span aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 bg-[url(/assets/today-header-corner-left.svg)] bg-no-repeat h-[var(--size-today-corner-left-h)] w-[var(--size-today-corner-left-w)]" />
        <span aria-hidden className="pointer-events-none absolute top-0 right-0 -z-10 bg-[url(/assets/today-header-corner-right.svg)] bg-no-repeat h-[var(--size-today-corner-right-h)] w-[var(--size-today-corner-right-w)]" />
        <div className="flex items-center gap-6">
          <h2 className="typo-headline-medium text-label-strong">
            {yearPrefix(date, today)}
            {month}월 {day}일
          </h2>
          {isToday && <span className="typo-label-1-regular text-label-alternative">오늘</span>}
        </div>
        <div className="flex items-center gap-2xs">
          <IconButton variant="secondary" label="이전 날" icon="arrows-left" onClick={onPrev} />
          <IconButton variant="secondary" label="다음 날" icon="arrows-right" onClick={onNext} />
          <SolidButton disable={isToday} onClick={onToday}>
            오늘
          </SolidButton>
        </div>
        <span
          aria-hidden
          className={cn("absolute inset-x-0 bottom-0 h-[var(--size-today-header-line)] bg-[var(--today-header-line)]", FADE, scrolled && "opacity-0")}
        />
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 bottom-0 h-[var(--size-today-header-line)] bg-[image:var(--today-header-line-scrolled)]",
            FADE,
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      {/* Shadow (Scroll=True): 헤더 밑 어두운 흐린 타원. 목록 위, 헤더 아래 */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute z-10 h-[var(--size-today-shadow-h)] w-[var(--size-today-shadow-w)] rounded-full bg-background-alternative blur-[var(--blur-today-shadow)]",
          FADE,
          scrolled ? "opacity-[var(--opacity-43)]" : "opacity-0",
        )}
        style={{ left: "var(--space-today-shadow-left)", top: "var(--space-today-shadow-top)" }}
      />

      {/* 패널 안쪽 흰 그림자(10%, 흐림 2): 헤더 위에 그려 네 변 모두 이어지게 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]"
      />

      <div className="relative min-h-0 flex-1">
        <div ref={listRef} onScroll={handleScroll} className="h-full overflow-y-auto [scrollbar-width:none]">
          {/* 날짜가 바뀌면 목록을 새로 그린다: 이전 날짜의 행·제목 위치에서 미끄러져 오는 움직임(FLIP)이 생기지 않게 */}
          <TaskList key={date} categories={categories} tasks={tasks} onStatusClick={onStatusClick} onToggleStar={onToggleStar} />
        </div>
        {/* 아래 페이드: 투명 → background/normal (타임블록과 같은 모양·높이). 맨 아래까지 내리면 가릴 내용이 없어 사라진다 */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-[var(--size-timetable-bottom-fade-h)] bg-linear-to-b from-transparent to-background-normal",
            "transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
            scroll.atEnd ? "opacity-0" : "opacity-100",
          )}
        />
        {/* 스크롤 바 (61%): 스크롤하는 동안만 */}
        {scroll.percent < 100 && (
          <ScrollBar
            percent={scroll.percent}
            position={scroll.position}
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
              showScrollBar ? "opacity-[var(--opacity-61)]" : "opacity-0",
            )}
          />
        )}
      </div>
    </section>
  );
}
