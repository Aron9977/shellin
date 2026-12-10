"use client";
/* eslint-disable @next/next/no-img-element -- 커서는 고정 그림(SVG)이라 next/image 최적화가 필요 없다 */

import { DndContext } from "@dnd-kit/core";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Gnb } from "@/components/Gnb";
import { TaskItem } from "@/components/TaskItem";
import { TimeTable } from "@/components/TimeTable";
import { TodayPanel } from "@/components/TodayPanel";
import { CATEGORIES, SAMPLE_TASKS, TODAY, WEEK_START, type Task } from "@/data/sample";
import { gridRange, todayCaption, toMinutes, weekDates } from "@/lib/schedule";
import { parseTaskInput, type TaskDraft } from "@/lib/tasks";

/**
 * 랜딩 데모 (2026-12-10, Figma 시안 없음)
 * 실제 홈 화면 컴포넌트(GNB · Today Panel · Time Table)를 그대로 그리고, 커서가 쓰는 모습을 시연한다.
 * 화면은 그림이 아니라 진짜 컴포넌트라 홈이 바뀌면 여기도 같이 바뀐다. 눌러지지는 않는다(inert).
 *
 * step (Landing이 정한다: 화면에 보이면 0단계부터 차례로 자동 재생하고, 단계 탭을 누르면 그 단계로 간다)
 *   -1 처음 모습 (시연 없음)
 *    0 쏟아내기: Task Input에 세 건을 적고 Enter → 인박스 맨 위에 쌓인다 ("제목/설명" 나눔 포함)
 *    1 오늘로: 인박스 일정을 투데이의 업무 그룹에 끌어다 놓는다 → date가 정해진다
 *    2 시간 배치: 투데이 일정을 시간표 14:00에 놓고, 아래 끝을 당겨 15:30까지 늘인다
 *    3 체크: 체크박스를 눌러 진행중 → 완료. 투데이와 시간표가 같이 바뀐다
 * 단계마다 시작 상태가 정해져 있어, 어느 단계로 가든 그 단계의 처음부터 보여 준다.
 * 시연이 끝나면 onDone(step)을 부른다 (Landing이 잠깐 뒤 다음 단계로 넘긴다). replay가 바뀌면 같은 단계를 처음부터 다시 한다.
 * 움직임을 줄이는 설정이면 시연 없이 단계의 끝 모습만 보여 준다.
 *
 * 화면 창에 맞추기: 무대(1594×900)를 창을 꽉 채우는 배율로 줄인다. 창이 무대보다 좁은 비율이면(좁은 화면)
 *   높이에 맞추고, 단계마다 보여 줄 곳(FOCUS)이 가운데 오도록 옆으로 옮긴다.
 * 값·모양은 styles/landing.css
 */
export type LandingDemoStep = -1 | 0 | 1 | 2 | 3;

/** 데모의 현재 시각 (시간표의 현재 시각 선) */
const NOW = "11:10";

const task = (t: Pick<Task, "id" | "title"> & Partial<Task>): Task => ({ status: "not_started", isStarred: false, ...t });

/** 0단계에서 적는 글. "/" 뒤는 설명이 된다 (PRD 5장) */
const ENTRIES = [
  { id: "demo-meeting", text: "주간 회의 자료 준비" },
  { id: "demo-cake", text: "엄마 생신 케이크 예약/토요일 픽업" },
  { id: "demo-book", text: "희수한테 책 돌려주기" },
];
/** 1·2단계에서 옮기는 일정, 3단계에서 체크하는 일정 */
const MOVE_ID = "demo-meeting";
const CHECK_ID = "demo-home";
const MOVE_CATEGORY = "work";
const BLOCK = { start: "14:00", first: "15:00", steps: ["15:15", "15:30"] };

const BASE: Task[] = [
  // 인박스
  task({ id: "demo-research", title: "경쟁 서비스 UX 리서치", isStarred: true }),
  task({ id: "demo-portfolio", title: "포트폴리오 소개글 다듬기" }),
  task({ id: "demo-hospital", title: "병원 예약 확인" }),
  task({ id: "demo-reading", title: "책 읽기 20페이지" }),
  // 투데이
  task({ id: CHECK_ID, title: "서비스 홈 화면 시안 정리", description: "홈 시안 2종 정리", categoryId: "work", date: TODAY, startTime: "09:30", endTime: "11:00", isStarred: true }),
  task({ id: "demo-feedback", title: "클라이언트 피드백 반영", description: "수정 요청 3건", categoryId: "work", date: TODAY, startTime: "11:30", endTime: "12:30" }),
  task({ id: "demo-presentation", title: "인터랙션 과제 발표 준비", description: "발표 자료와 시연", categoryId: "study", date: TODAY, startTime: "16:00", endTime: "17:30", dueDate: "2026-10-24" }),
  task({ id: "demo-expense", title: "이번 달 지출 내역 정리", categoryId: "personal", date: TODAY }),
  task({ id: "demo-gym", title: "헬스", categoryId: "routine", date: TODAY, startTime: "19:00", endTime: "20:00" }),
  task({ id: "demo-walk", title: "아침 산책하며 생각 정리", categoryId: "routine", date: TODAY, startTime: "07:30", endTime: "08:00", status: "completed" }),
  // 같은 주의 다른 날 (홈 더미 데이터 그대로)
  ...SAMPLE_TASKS.filter((t) => t.date && t.date !== TODAY),
];

const entryTask = (entry: (typeof ENTRIES)[number]): Task => task({ id: entry.id, title: entry.text, ...parseTaskInput(entry.text) });
const patch = (tasks: Task[], id: string, change: Partial<Task>) => tasks.map((t) => (t.id === id ? { ...t, ...change } : t));

/** 단계가 끝난 모습 */
const AFTER_DUMP: Task[] = [...ENTRIES.map(entryTask).reverse(), ...BASE];
const AFTER_TODAY: Task[] = [
  ...AFTER_DUMP.filter((t) => t.id !== MOVE_ID),
  { ...entryTask(ENTRIES[0]), date: TODAY, categoryId: MOVE_CATEGORY },
];
const AFTER_BLOCK = patch(AFTER_TODAY, MOVE_ID, { startTime: BLOCK.start, endTime: BLOCK.steps[BLOCK.steps.length - 1] });
const AFTER_CHECK = patch(AFTER_BLOCK, CHECK_ID, { status: "completed" });
const START = [BASE, AFTER_DUMP, AFTER_TODAY, AFTER_BLOCK];
const END = [AFTER_DUMP, AFTER_TODAY, AFTER_BLOCK, AFTER_CHECK];

/** 단계마다 밝게 둘 패널 (나머지는 어둡게) */
const LIT: Record<LandingDemoStep, { gnb: boolean; today: boolean; timetable: boolean }> = {
  [-1]: { gnb: true, today: true, timetable: true },
  0: { gnb: true, today: false, timetable: false },
  1: { gnb: true, today: true, timetable: false },
  2: { gnb: false, today: true, timetable: true },
  3: { gnb: false, today: true, timetable: true },
};
/** 좁은 화면에서 창 가운데에 둘 곳 (무대 너비 대비). 넓은 화면은 무대 전체가 보여 쓰이지 않는다 */
const FOCUS: Record<LandingDemoStep, number> = { [-1]: 0.23, 0: 0.12, 1: 0.23, 2: 0.52, 3: 0.52 };

/** 새 일정을 잠깐 강조하는 시간 (홈과 같다) */
const FOCUS_DURATION = 600;

/** 한글은 실제로 치는 것처럼 초성 → 초성+중성 → 받침 순서로 보여 준다 */
const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
function typingFrames(text: string): string[] {
  const frames: string[] = [];
  let done = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code >= 0 && code <= 11171) {
      const cho = Math.floor(code / 588);
      const jung = Math.floor((code % 588) / 28);
      frames.push(done + CHOSEONG[cho], done + String.fromCharCode(0xac00 + cho * 588 + jung * 28));
      if (code % 28) frames.push(done + ch);
    } else {
      frames.push(done + ch);
    }
    done += ch;
  }
  return frames;
}

/** React가 관리하는 입력창에 값을 넣는다 (직접 친 것처럼 change가 일어난다) */
function setInputValue(el: HTMLTextAreaElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

type Ghost = { type: "inbox" | "today"; task: Task; width: number; grabX: number; grabY: number };
type Box = { x: number; y: number; w: number; h: number };

export function LandingDemo({
  step,
  replay = 0,
  onDone,
}: {
  step: LandingDemoStep;
  /** 값이 바뀌면 같은 단계를 처음부터 다시 시연한다 */
  replay?: number;
  /** 단계의 시연이 끝났을 때 */
  onDone?: (step: LandingDemoStep) => void;
}) {
  const windowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  const [tasks, setTasks] = useState<Task[]>(BASE);
  const [focusedIds, setFocusedIds] = useState<string[]>([]);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [guide, setGuide] = useState<Box | null>(null);
  // 창 크기에 맞춘 배율. 재기 전에는 무대를 숨겨 둔다
  const [fit, setFit] = useState<{ scale: number; windowWidth: number; stageWidth: number } | null>(null);

  useLayoutEffect(() => {
    const win = windowRef.current;
    const stage = stageRef.current;
    if (!win || !stage) return;
    const measure = () => {
      if (!win.clientWidth || !win.clientHeight) return;
      setFit({
        scale: Math.max(win.clientWidth / stage.offsetWidth, win.clientHeight / stage.offsetHeight),
        windowWidth: win.clientWidth,
        stageWidth: stage.offsetWidth,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(win);
    return () => observer.disconnect();
  }, []);

  // Task Input에서 Enter: 실제 홈처럼 인박스 맨 위에 넣고 잠깐 강조한다. id는 단계의 끝 모습(AFTER_DUMP)과 같게 맞춘다
  const focusTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = focusTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);
  const addTask = useCallback((draft: TaskDraft) => {
    const entry = ENTRIES.find((e) => parseTaskInput(e.text)?.title === draft.title);
    const id = entry?.id ?? `demo-${draft.title}`;
    setTasks((prev) => (prev.some((t) => t.id === id) ? prev : [task({ id, ...draft }), ...prev]));
    setFocusedIds((prev) => [...prev, id]);
    const timer = setTimeout(() => {
      focusTimers.current.delete(timer);
      setFocusedIds((prev) => prev.filter((x) => x !== id));
    }, FOCUS_DURATION);
    focusTimers.current.add(timer);
  }, []);

  // 단계가 바뀌면 그 단계의 처음 모습으로 돌리고 시연을 시작한다
  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;

    setTasks(step < 0 ? BASE : START[step]);
    setGhost(null);
    setGuide(null);
    setFocusedIds([]);
    cursor.dataset.visible = "false";
    cursor.dataset.down = "false";
    const input = stage.querySelector<HTMLTextAreaElement>("textarea");
    if (input?.value) setInputValue(input, "");
    if (step < 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTasks(END[step]);
      return;
    }

    // 단계가 바뀌거나 화면을 떠나면 남은 동작을 모두 버린다 (기다리던 약속은 끝나지 않고 사라진다)
    let cancelled = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const restore: Array<() => void> = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          if (!cancelled) resolve();
        }, ms);
        timers.add(timer);
      });

    // 화면 좌표 → 무대 좌표 (무대는 줄어든 채로 그려진다)
    const box = (el: Element): Box => {
      const origin = stage.getBoundingClientRect();
      const k = origin.width / stage.offsetWidth;
      const rect = el.getBoundingClientRect();
      return { x: (rect.left - origin.left) / k, y: (rect.top - origin.top) / k, w: rect.width / k, h: rect.height / k };
    };
    const byText = (selector: string, text: string) =>
      Array.from(stage.querySelectorAll<HTMLElement>(selector)).find((el) => el.textContent?.includes(text));
    const todayRow = (title: string) => byText('[data-demo="today"] section section > div', title);

    // 커서
    const glide = (x: number, y: number, ms: number) => {
      cursor.style.transitionDuration = `${ms}ms, 200ms`;
      cursor.style.transform = `translate(${x}px, ${y}px)`;
      return wait(ms);
    };
    const appear = async (x: number, y: number) => {
      void glide(x, y, 0);
      void cursor.offsetWidth;
      cursor.dataset.visible = "true";
      await wait(240);
    };
    const leave = async () => {
      cursor.dataset.visible = "false";
      await wait(240);
    };
    const press = async () => {
      cursor.dataset.down = "true";
      await wait(150);
    };
    const release = async () => {
      cursor.dataset.down = "false";
      await wait(120);
    };
    const click = async () => {
      await press();
      await release();
    };
    // 행을 집는다: 커서에 Task Item Pressed가 붙고, 원래 행은 흐려진다
    const grab = async (row: HTMLElement, type: Ghost["type"], item: Task, at: number) => {
      const b = box(row);
      const grabX = b.w * at;
      const grabY = b.h / 2;
      await glide(b.x + grabX, b.y + grabY, 650);
      await press();
      setGhost({ type, task: item, width: b.w, grabX, grabY });
      row.style.transition = "opacity 200ms ease-out";
      row.style.opacity = "0.32";
      restore.push(() => {
        row.style.transition = "";
        row.style.opacity = "";
      });
      await wait(260);
    };
    const drop = async (next: Task[]) => {
      setGhost(null);
      setGuide(null);
      restore.splice(0).forEach((fn) => fn());
      setTasks(next);
      await release();
    };

    const scripts: Array<() => Promise<void>> = [
      // 0 쏟아내기
      async () => {
        const field = stage.querySelector<HTMLTextAreaElement>("textarea");
        if (!field) return;
        const target = box(field);
        await appear(target.x + 150, target.y - 220);
        await glide(target.x + 60, target.y + target.h / 2, 600);
        await click();
        // 글을 치는 동안에는 커서를 숨긴다 (글을 가리지 않게)
        await leave();
        for (const entry of ENTRIES) {
          let i = 0;
          for (const frame of typingFrames(entry.text)) {
            setInputValue(field, frame);
            await wait(26 + (i++ % 4) * 8);
          }
          await wait(320);
          field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
          await wait(620);
        }
      },
      // 1 인박스 → 투데이
      async () => {
        const moving = AFTER_DUMP.find((t) => t.id === MOVE_ID);
        const row = byText('[data-demo="gnb"] ul > li', moving?.title ?? "");
        const group = stage
          .querySelector(`[data-demo="today"] button[aria-label^="${CATEGORIES.find((c) => c.id === MOVE_CATEGORY)?.name}에"]`)
          ?.closest("section");
        if (!moving || !row || !group) return;
        const from = box(row);
        await appear(from.x + from.w * 0.7, from.y + 150);
        await grab(row, "inbox", moving, 0.3);
        const to = box(group);
        await glide(to.x + to.w * 0.42, to.y + to.h + 6, 1000);
        await wait(220);
        await drop(AFTER_TODAY);
        await wait(500);
        await leave();
      },
      // 2 투데이 → 시간표, 길이 조절
      async () => {
        const moving = AFTER_TODAY.find((t) => t.id === MOVE_ID);
        const row = todayRow(moving?.title ?? "");
        const columns = stage.querySelector('[data-demo="timetable"] .overflow-y-auto .grid-cols-7');
        const col = weekDates(WEEK_START).indexOf(TODAY);
        if (!moving || !row || !columns || col < 0) return;
        const grid = box(columns);
        const range = gridRange();
        const hour = grid.h / range.rows;
        const slot: Box = {
          x: grid.x + (grid.w / 7) * col,
          y: grid.y + ((toMinutes(BLOCK.start) - range.start) / 60) * hour,
          w: grid.w / 7,
          h: ((toMinutes(BLOCK.first) - toMinutes(BLOCK.start)) / 60) * hour,
        };
        const from = box(row);
        await appear(from.x + from.w * 0.6, from.y + 120);
        await grab(row, "today", moving, 0.28);
        // 시간표 위로 들어서면 놓일 자리가 보인다
        await glide(slot.x - 90, slot.y + 60, 620);
        setGuide(slot);
        await glide(slot.x + slot.w * 0.3, slot.y + 3, 480);
        await wait(260);
        await drop(patch(AFTER_TODAY, MOVE_ID, { startTime: BLOCK.start, endTime: BLOCK.first }));
        await wait(520);
        // 아래 끝을 당겨 15분씩 늘인다
        await glide(slot.x + slot.w * 0.5, slot.y + slot.h - 3, 420);
        await press();
        let y = slot.y + slot.h - 3;
        for (const endTime of BLOCK.steps) {
          y += hour / 4;
          void glide(slot.x + slot.w * 0.5, y, 220);
          await wait(180);
          setTasks((prev) => patch(prev, MOVE_ID, { endTime }));
          await wait(200);
        }
        await release();
        await wait(400);
        await leave();
      },
      // 3 체크: 미완료 → 진행중 → 완료
      async () => {
        const target = AFTER_BLOCK.find((t) => t.id === CHECK_ID);
        const checkbox = todayRow(target?.title ?? "")?.querySelector('button[aria-label="상태 바꾸기"]');
        if (!checkbox) return;
        const b = box(checkbox);
        await appear(b.x + 160, b.y + 130);
        await glide(b.x + b.w / 2, b.y + b.h / 2, 700);
        await click();
        setTasks((prev) => patch(prev, CHECK_ID, { status: "in_progress" }));
        await wait(1000);
        await click();
        setTasks(AFTER_CHECK);
        await wait(700);
        await leave();
      },
    ];

    void (async () => {
      // 처음 모습이 그려지고(좁은 화면은 무대가 옮겨 가고) 난 뒤 시작한다
      await wait(500);
      await scripts[step]();
      // 찾지 못한 요소가 있어 시연을 건너뛰었어도 끝 모습은 맞춘다
      if (cancelled) return;
      setTasks(END[step]);
      onDoneRef.current?.(step);
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      restore.forEach((fn) => fn());
    };
  }, [step, replay]);

  const inbox = tasks.filter((t) => !t.date);
  const scheduled = tasks.filter((t) => t.date);
  const lit = LIT[step];
  const colorOf = (id?: string) => {
    const category = CATEGORIES.find((c) => c.id === id);
    return category && `var(--${category.color})`;
  };

  // 창을 꽉 채우는 배율로 줄이고, 옆이 넘치면 지금 단계의 자리가 가운데 오게 옮긴다
  const overflow = fit ? fit.windowWidth - fit.stageWidth * fit.scale : 0;
  const offset = fit ? Math.min(0, Math.max(overflow, fit.windowWidth / 2 - FOCUS[step] * fit.stageWidth * fit.scale)) : 0;

  return (
    <div ref={windowRef} className="landing-window" aria-hidden inert>
      <div
        ref={stageRef}
        className="landing-stage"
        data-ready={fit !== null}
        style={{
          transform: `translate(${offset}px, 0) scale(${fit?.scale ?? 1})`,
          // 무대가 많이 줄어도 커서는 알아볼 수 있는 크기로
          ["--landing-cursor-scale" as string]: fit ? Math.min(2.4, Math.max(1, 0.85 / fit.scale)) : 1,
        }}
      >
        <DndContext id="landing-demo">
          <div className="landing-panel" data-demo="gnb" data-dim={!lit.gnb}>
            <Gnb inbox={inbox} enterTab="inbox" focusedIds={focusedIds} onAddTask={addTask} drawerDisable />
          </div>
          <div className="landing-panel" data-demo="today" data-dim={!lit.today}>
            <TodayPanel date={TODAY} today={TODAY} categories={CATEGORIES} tasks={scheduled.filter((t) => t.date === TODAY)} />
          </div>
          <div className="landing-panel" data-demo="timetable" data-fill="true" data-dim={!lit.timetable}>
            <TimeTable weekStart={WEEK_START} today={TODAY} categories={CATEGORIES} tasks={scheduled} now={NOW} selectedDate={TODAY} />
          </div>
        </DndContext>

        {guide && <div className="landing-guide" style={{ left: guide.x, top: guide.y, width: guide.w, height: guide.h }} />}

        <div ref={cursorRef} className="landing-cursor" data-visible="false" data-down="false">
          {ghost && (
            <div className="landing-ghost" style={{ width: ghost.width, left: -ghost.grabX, top: -ghost.grabY }}>
              {ghost.type === "inbox" ? (
                <TaskItem
                  type="inbox"
                  interaction="pressed"
                  title={ghost.task.title}
                  caption={ghost.task.description}
                  favorite={ghost.task.isStarred}
                />
              ) : (
                <TaskItem
                  type="today"
                  interaction="pressed"
                  status={ghost.task.status}
                  title={ghost.task.title}
                  caption={todayCaption(ghost.task)}
                  favorite={ghost.task.isStarred}
                  color={colorOf(ghost.task.categoryId)}
                />
              )}
            </div>
          )}
          <span className="landing-cursor-ring" />
          <img src="/assets/landing/cursor.svg" alt="" className="landing-cursor-arrow" />
        </div>
      </div>
    </div>
  );
}
