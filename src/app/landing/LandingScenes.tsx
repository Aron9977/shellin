"use client";
/* eslint-disable @next/next/no-img-element -- 커서는 고정 그림(SVG)이라 next/image 최적화가 필요 없다 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DayLabel } from "@/components/DayLabel";
import { InboxRow } from "@/components/InboxRow";
import { TaskItem } from "@/components/TaskItem";
import { TodayRow } from "@/components/TodayRow";
import { NumberBadge } from "@/components/ui/NumberBadge";
import { timeRangeLabel, toMinutes } from "@/lib/schedule";
import type { TaskStatus } from "@/types/task";

/**
 * 랜딩의 장점 세 가지 (2026-12-10 최종본, PRD 5장 "랜딩 페이지 > 장점 세 가지". Figma 시안 없음)
 * 카드마다 제목 한 줄 + 작은 화면. 작은 화면은 실제 컴포넌트(Task Item · Inbox Row · Today Row · Day Label · Number Badge)로 그리고
 * 되풀이해 움직인다. 실제 앱에 있는 동작만 보여 준다.
 *   1. 모든 일정을 한눈에: 인박스·투데이·시간표가 한 화면에, 현황 숫자(중요 · 마감 임박 · 미시작)
 *   2. 쉬운 일정 조정: 블록을 끌어 다른 날·시간으로 옮기고, 아래 끝을 당겨 15분씩 늘인다
 *   3. 확실한 일정 팔로우업: 미완료 → 진행중 → (다음 날 목록에 따라옴) → 완료
 * 가로로 긴 상자 세 개를 위에서 아래로 둔다. 스크롤 위치(화면 가운데)에 있는 상자 하나만 밝게 처음부터 움직이고, 나머지는 어둡게 멈춘다.
 * 움직임을 줄이는 설정이면 마지막 모습만 보여 준다.
 * 값·모양은 styles/landing.css
 */

const WORK = "var(--denotives-violet)";
const STUDY = "var(--status-negative)";
const PERSONAL = "var(--denotives-skyblue)";
const ROUTINE = "var(--denotives-yellow)";

type CursorState = "off" | "over" | "down";

/** 정해진 시간표대로 장면을 넘긴다 (끝나면 처음으로). 포커스된 상자일 때만 돌고, 포커스를 받으면 처음부터 */
function useFrames(durations: number[], playing: boolean) {
  const [frame, setFrame] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    setFrame(reduced ? durations.length - 1 : 0);
  }, [playing, reduced, durations.length]);

  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setTimeout(() => setFrame((f) => (f + 1) % durations.length), durations[frame]);
    return () => clearTimeout(timer);
  }, [playing, reduced, frame, durations]);

  return frame;
}

function Cursor({ state, x, y }: { state: CursorState; x: number | string; y: number | string }) {
  return <img src="/assets/landing/cursor.svg" alt="" className="landing-scene-cursor" data-state={state} style={{ left: x, top: y }} />;
}

/** 가로로 긴 상자: 왼쪽 번호·제목, 오른쪽 작은 화면 */
function Scene({ no, focus, title, children }: { no: number; focus: boolean; title: string; children: ReactNode }) {
  return (
    <article className="landing-scene" data-focus={focus}>
      <span className="landing-scene-no">{String(no).padStart(2, "0")}</span>
      <h3 className="landing-scene-title">{title}</h3>
      <div className="landing-scene-view" aria-hidden inert>
        {children}
      </div>
    </article>
  );
}

/* ── 1. 모든 일정을 한눈에: 인박스 → 투데이 → 시간표 → 현황 숫자를 차례로 비춘다 ── */
const GLANCE_MS = [1300, 1300, 1300, 1900];

function SceneGlance({ focus }: { focus: boolean }) {
  const frame = useFrames(GLANCE_MS, focus);
  const lit = (index: number) => frame === index || frame === GLANCE_MS.length - 1;
  return (
    <Scene no={1} focus={focus} title="모든 일정을 한눈에">
      <div className="landing-scene-home">
        <div className="landing-scene-pane" data-lit={lit(0)}>
          <p className="landing-scene-pane-title">인박스</p>
          <InboxRow>
            <TaskItem type="inbox" title="경쟁 서비스 UX 리서치" favorite />
          </InboxRow>
          <InboxRow>
            <TaskItem type="inbox" title="엄마 생신 케이크 예약" caption="토요일 픽업" />
          </InboxRow>
          <InboxRow>
            <TaskItem type="inbox" title="병원 예약 확인" />
          </InboxRow>
        </div>
        <div className="landing-scene-pane" data-lit={lit(1)}>
          <p className="landing-scene-pane-title">10월 22일</p>
          <TodayRow>
            <TaskItem type="today" status="completed" title="아침 산책" color={ROUTINE} />
          </TodayRow>
          <TodayRow>
            <TaskItem type="today" status="in_progress" title="시안 정리" caption="09:30 ~ 11:00" color={WORK} favorite />
          </TodayRow>
          <TodayRow>
            <TaskItem type="today" title="발표 준비" caption="16:00 ~ 17:30" color={STUDY} />
          </TodayRow>
        </div>
        <div className="landing-scene-pane" data-lit={lit(2)} data-blocks="true">
          <p className="landing-scene-pane-title">시간표</p>
          <div className="landing-scene-pane-block" data-size="tall">
            <TaskItem type="timeblock" status="in_progress" title="시안 정리" caption={timeRangeLabel("09:30", "11:00")} color={WORK} />
          </div>
          <div className="landing-scene-pane-block">
            <TaskItem type="timeblock" title="발표 준비" caption={timeRangeLabel("16:00", "17:30")} color={STUDY} />
          </div>
        </div>
      </div>
      <div className="landing-scene-counts" data-lit={frame === GLANCE_MS.length - 1}>
        {[
          ["중요", 4],
          ["마감 임박", 2],
          ["미시작", 5],
        ].map(([label, n]) => (
          <span key={label}>
            {label}
            <NumberBadge filled={false}>{n}</NumberBadge>
          </span>
        ))}
      </div>
    </Scene>
  );
}

/* ── 2. 쉬운 일정 조정: 블록을 끌어 다음 날로 옮기고, 아래 끝을 당겨 15분씩 늘인다 ── */
const ADJUST_FIRST_HOUR = 10;
const ADJUST_HOURS = [10, 11, 12, 13, 14, 15];
const ADJUST_SPOTS = [
  { column: 0, start: "14:00" },
  { column: 1, start: "10:00" },
];
const ADJUST: Array<{ at: 0 | 1; end: string; held: boolean; grip: "move" | "edge"; cursor: CursorState; ms: number }> = [
  { at: 0, end: "15:00", held: false, grip: "move", cursor: "off", ms: 1000 },
  { at: 0, end: "15:00", held: false, grip: "move", cursor: "over", ms: 550 },
  { at: 0, end: "15:00", held: true, grip: "move", cursor: "down", ms: 360 },
  { at: 1, end: "11:00", held: true, grip: "move", cursor: "down", ms: 950 },
  { at: 1, end: "11:00", held: false, grip: "move", cursor: "over", ms: 450 },
  { at: 1, end: "11:00", held: false, grip: "edge", cursor: "over", ms: 500 },
  { at: 1, end: "11:00", held: false, grip: "edge", cursor: "down", ms: 300 },
  { at: 1, end: "11:15", held: false, grip: "edge", cursor: "down", ms: 300 },
  { at: 1, end: "11:30", held: false, grip: "edge", cursor: "down", ms: 300 },
  { at: 1, end: "11:30", held: false, grip: "edge", cursor: "over", ms: 450 },
  { at: 1, end: "11:30", held: false, grip: "edge", cursor: "off", ms: 2200 },
];
const ADJUST_MS = ADJUST.map((f) => f.ms);

function SceneAdjust({ focus }: { focus: boolean }) {
  const frame = useFrames(ADJUST_MS, focus);
  const { at, end, held, grip, cursor } = ADJUST[frame];
  const spot = ADJUST_SPOTS[at];
  // 옮기는 중에는 길이를 그대로 두고(1시간), 다 옮긴 뒤 끝 시각만 바뀐다
  const start = spot.start;
  const shownEnd = at === 0 ? "15:00" : end;
  const top = (time: string) => `calc(var(--landing-scene-hour) * ${(toMinutes(time) - ADJUST_FIRST_HOUR * 60) / 60})`;
  const tall = (from: string, to: string) => `calc(var(--landing-scene-hour) * ${(toMinutes(to) - toMinutes(from)) / 60})`;
  return (
    <Scene no={2} focus={focus} title="쉬운 일정 조정">
      <div className="landing-scene-days">
        <div className="landing-scene-day-labels">
          <DayLabel state="active" date="22" day="목" today />
          <DayLabel date="23" day="금" />
        </div>
        <div className="landing-scene-grid" data-compact="true" style={{ ["--landing-scene-rows" as string]: ADJUST_HOURS.length }}>
          <div className="landing-scene-axis">
            {ADJUST_HOURS.map((h) => (
              <span key={h}>{h}:00</span>
            ))}
          </div>
          <div className="landing-scene-column" data-columns="2">
            <div className="landing-scene-block" data-column="0" style={{ top: top("10:00"), height: tall("10:00", "12:30") }}>
              <TaskItem type="timeblock" title="서비스 홈 화면 시안 정리" caption={timeRangeLabel("10:00", "12:30")} color={WORK} />
            </div>
            <div className="landing-scene-block" data-column="1" style={{ top: top("13:00"), height: tall("13:00", "15:00") }}>
              <TaskItem type="timeblock" title="인터랙션 과제 발표 준비" caption={timeRangeLabel("13:00", "15:00")} color={STUDY} />
            </div>
            <div
              className="landing-scene-block"
              data-column={spot.column}
              data-moving="true"
              style={{ top: top(start), height: tall(start, shownEnd) }}
            >
              <TaskItem
                type="timeblock"
                interaction={held ? "pressed" : "default"}
                title="사용자 인터뷰 질문지 작성"
                caption={timeRangeLabel(start, shownEnd)}
                color={WORK}
                edge={grip === "edge" && cursor !== "off"}
              />
              <Cursor state={cursor} x="56%" y={grip === "edge" ? `calc(${tall(start, shownEnd)} - 3px)` : "42%"} />
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}

/* ── 3. 확실한 일정 팔로우업: 진행중으로 두면 다음 날 목록에 따라오고, 끝내면 체크 ── */
const FOLLOW: Array<{ day: 0 | 1; status: TaskStatus; cursor: CursorState; ms: number }> = [
  { day: 0, status: "not_started", cursor: "off", ms: 1000 },
  { day: 0, status: "not_started", cursor: "over", ms: 600 },
  { day: 0, status: "in_progress", cursor: "down", ms: 320 },
  { day: 0, status: "in_progress", cursor: "off", ms: 1300 },
  { day: 1, status: "in_progress", cursor: "off", ms: 1500 },
  { day: 1, status: "in_progress", cursor: "over", ms: 600 },
  { day: 1, status: "completed", cursor: "down", ms: 320 },
  { day: 1, status: "completed", cursor: "off", ms: 2200 },
];
const FOLLOW_MS = FOLLOW.map((f) => f.ms);
const FOLLOW_DAYS = [
  { date: "10월 22일", note: "오늘", other: { title: "이번 달 지출 내역 정리", status: "completed" as TaskStatus } },
  { date: "10월 23일", note: "다음 날", other: { title: "병원 예약 확인", status: "not_started" as TaskStatus } },
];

function SceneFollow({ focus }: { focus: boolean }) {
  const frame = useFrames(FOLLOW_MS, focus);
  const { day, status, cursor } = FOLLOW[frame];
  const { date, note, other } = FOLLOW_DAYS[day];
  // 다음 날로 넘어와 아직 체크하기 전에는 따라온 일정을 잠깐 강조한다
  const arrived = day === 1 && status === "in_progress" && cursor === "off";
  // 같은 날의 다른 일정: 완료한 일정은 아래, 미완료는 위 (따라온 일정은 완료 바로 위, PRD 5장)
  const otherRow = (
    <div key={other.title} className="landing-scene-row" data-enter="true">
      <TodayRow>
        <TaskItem type="today" status={other.status} title={other.title} color={PERSONAL} />
      </TodayRow>
    </div>
  );
  return (
    <Scene no={3} focus={focus} title="확실한 일정 팔로우업">
      <div className="landing-scene-list">
        <p key={date} className="landing-scene-date">
          {date} <span>{note}</span>
        </p>
        {day === 1 && otherRow}
        <div className="landing-scene-row">
          <TodayRow>
            <TaskItem
              type="today"
              status={status}
              interaction={arrived ? "focused" : "default"}
              title="포트폴리오 소개글 다듬기"
              caption="빠르게 끝내기"
              color={PERSONAL}
            />
          </TodayRow>
          <Cursor state={cursor} x={17} y={15} />
        </div>
        {day === 0 && otherRow}
      </div>
    </Scene>
  );
}

export function LandingScenes() {
  const listRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(-1);

  // 화면 가운데에 가장 가까운 상자 하나에 포커스. 목록이 화면 밖이면 아무것도 움직이지 않는다
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const cards = Array.from(listRef.current?.children ?? []);
      const middle = window.innerHeight * 0.5;
      let best = -1;
      let bestGap = Infinity;
      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const gap = Math.abs(rect.top + rect.height / 2 - middle);
        if (gap < bestGap) {
          bestGap = gap;
          best = index;
        }
      });
      setFocus(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={listRef} className="landing-scenes">
      <SceneGlance focus={focus === 0} />
      <SceneAdjust focus={focus === 1} />
      <SceneFollow focus={focus === 2} />
    </div>
  );
}
