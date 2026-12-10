"use client";
/* eslint-disable @next/next/no-img-element -- 커서는 고정 그림(SVG)이라 next/image 최적화가 필요 없다 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DayLabel } from "@/components/DayLabel";
import { InboxRow } from "@/components/InboxRow";
import { TaskItem } from "@/components/TaskItem";
import { TodayRow } from "@/components/TodayRow";
import { ListCell } from "@/components/ui/ListCell";
import { NumberBadge } from "@/components/ui/NumberBadge";
import { timeRangeLabel, toMinutes } from "@/lib/schedule";
import type { TaskStatus } from "@/types/task";

/**
 * 랜딩의 "이럴 때, 이렇게" 구간 (2026-12-10, Figma 시안 없음)
 * 하루 중 만나는 순간(말풍선) 하나에 기능 하나를 붙여, 작은 화면에서 되풀이해 보여 준다.
 * 작은 화면은 실제 컴포넌트(Task Item · Inbox Row · Today Row · Day Label · List Cell · Number Badge)로 그린다.
 * 실제 앱에 있는 동작만 보여 준다: 타임블록 길이 조절(15분 단위), 진행중 일정 이월, "제목/설명" 나눔,
 *   타임블록을 다른 날로 옮기기, 컨트롤 탭 현황 숫자.
 * 말풍선은 Figma 기획서(02. 일정 관리 서비스 171:89726)의 사용자 말을 바탕으로 썼다.
 * 화면에 보일 때만 움직인다. 움직임을 줄이는 설정이면 마지막 모습만 보여 준다.
 * 값·모양은 styles/landing.css
 */

const WORK = "var(--denotives-violet)";
const STUDY = "var(--status-negative)";
const PERSONAL = "var(--denotives-skyblue)";

type CursorState = "off" | "over" | "down";

/** 정해진 시간표대로 장면을 넘긴다 (끝나면 처음으로). 카드가 화면에 보일 때만 돈다 */
function useFrames(durations: number[]) {
  const ref = useRef<HTMLElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(durations.length - 1);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [durations.length]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setFrame((f) => (f + 1) % durations.length), durations[frame]);
    return () => clearTimeout(timer);
  }, [playing, frame, durations]);

  return [ref, frame] as const;
}

function Cursor({ state, x, y }: { state: CursorState; x: number | string; y: number | string }) {
  return <img src="/assets/landing/cursor.svg" alt="" className="landing-scene-cursor" data-state={state} style={{ left: x, top: y }} />;
}

/** 순간(언제 + 말풍선) → 작은 화면 → 설명 */
function Scene({
  sceneRef,
  size,
  when,
  say,
  title,
  body,
  children,
}: {
  sceneRef?: React.Ref<HTMLElement>;
  size: "wide" | "half" | "third";
  when: string;
  say: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <article ref={sceneRef} className="landing-scene" data-size={size}>
      <header className="landing-scene-moment">
        <span className="landing-scene-when">{when}</span>
        <p className="landing-say">{say}</p>
      </header>
      <div className="landing-scene-view" aria-hidden inert>
        {children}
      </div>
      <div className="landing-scene-text">
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
    </article>
  );
}

/* ── 1. 길이 조절: 블록 아래 끝을 당겨 15분씩 늘인다 ── */
const RESIZE_START = "14:00";
const RESIZE_FIRST_HOUR = 14;
const RESIZE_HOURS = [14, 15, 16, 17];
const RESIZE: Array<{ end: string; cursor: CursorState; ms: number }> = [
  { end: "15:00", cursor: "off", ms: 1100 },
  { end: "15:00", cursor: "over", ms: 600 },
  { end: "15:00", cursor: "down", ms: 350 },
  { end: "15:15", cursor: "down", ms: 320 },
  { end: "15:30", cursor: "down", ms: 320 },
  { end: "15:30", cursor: "over", ms: 500 },
  { end: "15:30", cursor: "off", ms: 2200 },
];
const RESIZE_MS = RESIZE.map((f) => f.ms);

const lengthLabel = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" ");
};

function SceneResize() {
  const [ref, frame] = useFrames(RESIZE_MS);
  const { end, cursor } = RESIZE[frame];
  const hours = (time: string) => (toMinutes(time) - RESIZE_FIRST_HOUR * 60) / 60;
  const height = `calc(var(--landing-scene-hour) * ${hours(end) - hours(RESIZE_START)})`;
  return (
    <Scene
      sceneRef={ref}
      size="wide"
      when="오후 2:50 · 회의 중"
      say="회의가 30분은 더 걸리겠는데"
      title="길어지면 아래 끝을 당기세요"
      body="15분씩 늘고 줄어요. 수정 창이 뜨지 않아서, 앞뒤 일정을 보면서 맞출 수 있어요."
    >
      <div className="landing-scene-grid" style={{ ["--landing-scene-rows" as string]: RESIZE_HOURS.length }}>
        <div className="landing-scene-axis">
          {RESIZE_HOURS.map((h) => (
            <span key={h}>{h}:00</span>
          ))}
        </div>
        <div className="landing-scene-column">
          <div className="landing-scene-block" style={{ top: 0, height }}>
            <TaskItem type="timeblock" title="주간 회의" caption={timeRangeLabel(RESIZE_START, end)} color={WORK} edge={cursor !== "off"} />
          </div>
          <div className="landing-scene-block" style={{ top: `calc(var(--landing-scene-hour) * ${hours("16:00")})`, height: "var(--landing-scene-hour)" }}>
            <TaskItem type="timeblock" title="클라이언트 피드백 반영" caption={timeRangeLabel("16:00", "17:00")} color={STUDY} />
          </div>
          <Cursor state={cursor} x="58%" y={`calc(${height} - 3px)`} />
        </div>
        <p className="landing-scene-readout">
          <span key={end}>{lengthLabel(toMinutes(end) - toMinutes(RESIZE_START))}</span>
        </p>
      </div>
    </Scene>
  );
}

/* ── 2. 진행중: 끝내지 못한 일은 다음 날 목록으로 따라온다 ── */
const CARRY: Array<{ day: 0 | 1; status: TaskStatus; cursor: CursorState; ms: number }> = [
  { day: 0, status: "not_started", cursor: "off", ms: 1100 },
  { day: 0, status: "not_started", cursor: "over", ms: 650 },
  { day: 0, status: "in_progress", cursor: "down", ms: 320 },
  { day: 0, status: "in_progress", cursor: "off", ms: 1500 },
  { day: 1, status: "in_progress", cursor: "off", ms: 2600 },
];
const CARRY_MS = CARRY.map((f) => f.ms);
const CARRY_DAYS = [
  { date: "10월 22일", note: "오늘", other: { title: "이번 달 지출 내역 정리", status: "completed" as TaskStatus } },
  { date: "10월 23일", note: "다음 날", other: { title: "병원 예약 확인", status: "not_started" as TaskStatus } },
];

function SceneCarry() {
  const [ref, frame] = useFrames(CARRY_MS);
  const { day, status, cursor } = CARRY[frame];
  const { date, note, other } = CARRY_DAYS[day];
  return (
    <Scene
      sceneRef={ref}
      size="half"
      when="오후 6:40 · 퇴근 전"
      say="이건 오늘 다 못 끝내겠다"
      title="하던 일은 ‘진행중’으로"
      body="체크박스를 한 번 누르면 진행중이에요. 끝낼 때까지 다음 날 목록에 알아서 따라와요."
    >
      <div className="landing-scene-list">
        <p key={date} className="landing-scene-date">
          {date} <span>{note}</span>
        </p>
        <div className="landing-scene-row">
          <TodayRow>
            <TaskItem
              type="today"
              status={status}
              interaction={day === 1 ? "focused" : "default"}
              title="포트폴리오 소개글 다듬기"
              caption="빠르게 끝내기"
              color={PERSONAL}
            />
          </TodayRow>
          <Cursor state={cursor} x={17} y={15} />
        </div>
        <div key={other.title} className="landing-scene-row" data-enter="true">
          <TodayRow>
            <TaskItem type="today" status={other.status} title={other.title} color={PERSONAL} />
          </TodayRow>
        </div>
      </div>
    </Scene>
  );
}

/* ── 3. "제목/설명": "/" 뒤에 적은 말은 메모로 남는다 ── */
const SPLIT_TEXT = Array.from("엄마 생신 케이크 예약/토요일 픽업");
const SPLIT_AT = SPLIT_TEXT.indexOf("/");
const SPLIT_MS = [...SPLIT_TEXT.map(() => 80), 800, 700, 2600];

function SceneSplit() {
  const [ref, frame] = useFrames(SPLIT_MS);
  const typed = frame <= SPLIT_TEXT.length ? SPLIT_TEXT.slice(0, Math.min(frame + 1, SPLIT_TEXT.length)) : [];
  const added = frame > SPLIT_TEXT.length;
  return (
    <Scene
      sceneRef={ref}
      size="third"
      when="오전 9:12 · 출근길"
      say="아 맞다, 케이크 예약!"
      title="‘/’ 하나로 제목과 메모를"
      body="‘/’ 뒤에 적은 말은 메모로 따로 남아요. 날짜는 나중에 정해도 돼요."
    >
      <div className="landing-scene-inbox">
        <div className="landing-scene-rows">
          {added && (
            <InboxRow variant={frame === SPLIT_TEXT.length + 1 ? "focused" : "default"} className="landing-scene-new">
              <TaskItem type="inbox" title={SPLIT_TEXT.slice(0, SPLIT_AT).join("")} caption={SPLIT_TEXT.slice(SPLIT_AT + 1).join("")} />
            </InboxRow>
          )}
          <InboxRow>
            <TaskItem type="inbox" title="희수한테 책 돌려주기" />
          </InboxRow>
        </div>
        <p className="landing-scene-input" data-empty={typed.length === 0}>
          {typed.length === 0
            ? "마음껏 쏟아내세요"
            : typed.map((ch, i) => (
                <span key={i} data-slash={i === SPLIT_AT}>
                  {ch}
                </span>
              ))}
          {typed.length > 0 && <i />}
        </p>
      </div>
    </Scene>
  );
}

/* ── 4. 다른 날로: 블록을 끌어 옮기면 날짜와 시간이 같이 바뀐다 ── */
const MOVE_FIRST_HOUR = 10;
const MOVE_HOURS = [10, 11, 12, 13, 14, 15];
const MOVE_SPOTS = [
  { column: 0, start: "14:00", end: "16:00" },
  { column: 1, start: "10:00", end: "12:00" },
];
const MOVE: Array<{ at: 0 | 1; held: boolean; cursor: CursorState; ms: number }> = [
  { at: 0, held: false, cursor: "off", ms: 1100 },
  { at: 0, held: false, cursor: "over", ms: 600 },
  { at: 0, held: true, cursor: "down", ms: 380 },
  { at: 1, held: true, cursor: "down", ms: 1000 },
  { at: 1, held: false, cursor: "over", ms: 500 },
  { at: 1, held: false, cursor: "off", ms: 2400 },
];
const MOVE_MS = MOVE.map((f) => f.ms);

function SceneMove() {
  const [ref, frame] = useFrames(MOVE_MS);
  const { at, held, cursor } = MOVE[frame];
  const spot = MOVE_SPOTS[at];
  const top = (time: string) => `calc(var(--landing-scene-hour) * ${(toMinutes(time) - MOVE_FIRST_HOUR * 60) / 60})`;
  const tall = (start: string, end: string) => `calc(var(--landing-scene-hour) * ${(toMinutes(end) - toMinutes(start)) / 60})`;
  return (
    <Scene
      sceneRef={ref}
      size="third"
      when="오후 1:30 · 점심 먹고"
      say="내일 오전이 비네, 내일 하자"
      title="통째로 다른 날로"
      body="블록을 끌어 옮기면 날짜와 시간이 한 번에 바뀌어요. 다시 적을 필요가 없어요."
    >
      <div className="landing-scene-days">
        <div className="landing-scene-day-labels">
          <DayLabel state="active" date="22" day="목" today />
          <DayLabel date="23" day="금" />
        </div>
        <div className="landing-scene-grid" data-compact="true" style={{ ["--landing-scene-rows" as string]: MOVE_HOURS.length }}>
          <div className="landing-scene-axis">
            {MOVE_HOURS.map((h) => (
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
            <div className="landing-scene-block" data-column={spot.column} data-moving="true" style={{ top: top(spot.start), height: tall(spot.start, spot.end) }}>
              <TaskItem
                type="timeblock"
                interaction={held ? "pressed" : "default"}
                title="사용자 인터뷰 질문지 작성"
                caption={timeRangeLabel(spot.start, spot.end)}
                color={WORK}
              />
              <Cursor state={cursor} x="56%" y="42%" />
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}

/* ── 5. 현황: 급한 일부터 숫자로 ── */
function SceneStatus() {
  const count = (n: number) => (
    <NumberBadge filled={false} className="pl-lg">
      {n}
    </NumberBadge>
  );
  return (
    <Scene
      size="third"
      when="금요일 아침"
      say="이번 주에 급한 게 뭐였더라?"
      title="챙길 일부터 숫자로"
      body="별 표시한 일, 마감이 가까운 일, 아직 시작 못 한 일이 몇 개인지 먼저 보여 줘요."
    >
      <div className="landing-scene-menu">
        <ListCell interactive={false} verticalAlign="center" label="중요 일정" trailingContent={count(4)} chevron />
        <ListCell interactive={false} verticalAlign="center" label="마감기한 임박 일정" trailingContent={count(2)} chevron className="landing-scene-pulse" />
        <ListCell interactive={false} verticalAlign="center" label="미시작 일정" trailingContent={count(5)} chevron />
      </div>
    </Scene>
  );
}

export function LandingScenes() {
  return (
    <div className="landing-scenes">
      <SceneResize />
      <SceneCarry />
      <SceneSplit />
      <SceneMove />
      <SceneStatus />
    </div>
  );
}
