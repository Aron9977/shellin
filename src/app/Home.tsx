"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Gnb, type GnbTab } from "@/components/Gnb";
import { useTaskActions } from "@/lib/task-actions";
import { trackOnboardingCompleted, trackTaskScheduled } from "@/lib/analytics";
import { Onboarding, type OnboardingStepId } from "@/components/Onboarding";
import { CATEGORIES as DEFAULT_CATEGORIES } from "@/data/sample";
import { taskCaption } from "@/lib/task-caption";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { TaskItem } from "@/components/TaskItem";
import { TodayDateContext, TodayDemoDropContext } from "@/components/TaskList";
import { TimeblockPanel } from "@/components/TimeblockPanel";
import { TodayPanel } from "@/components/TodayPanel";
import {
  applyDrop,
  endCopyDrag,
  hasTimeConflict,
  isCopyHeld,
  pointerInside,
  startCopyDrag,
  TIME_CONFLICT_MESSAGE,
  type DragData,
  type DropData,
} from "@/lib/drag";
import { addDays, fromMinutes, newBlockMinutes, shiftView, timeRangeLabel, viewDays, viewStart, type TimelineView } from "@/lib/schedule";
import { applyPanelWidth, useSettings } from "@/lib/settings-store";
import { useTaskStore } from "@/lib/task-store";
import { useFeedbackDialog } from "@/lib/feedback";
import { ALL_STATUSES, allCategories, createInboxTask, parseTaskInput, passesFilters, type CategoryFilter, type StatusFilter } from "@/lib/tasks";
import type { Task } from "@/data/sample";


/**
 * Home (Figma: Home 126:82378)
 * GNB · Today Panel · Timeblock Panel을 space/xs 간격으로 나란히 놓는다. 배경 background/alternative
 * 일정은 공용 저장소(lib/task-store) 한 곳(tasks)에 두고, 세 영역은 값으로 걸러 보여 준다 (PRD 4장). 바꾸면 세 영역에 바로 반영된다.
 * 3단계: 아직 저장하지 않는다. 가짜 데이터로 시작하고, 4단계에서 Supabase로 바꾼다.
 * 화면 가로에 따른 배치 (2026-12-14, 모바일 화면은 만들지 않는다):
 *   --layout-compact-width(718 = GNB 최소 + 간격 + 투두리스트 최소) 이상: GNB·투두리스트는 가로 고정, 타임블록이 남는 가로를 채운다.
 *     타임블록은 Time Cell이 최소 너비(40)가 될 때까지 줄고, 그 뒤로는 오른쪽부터 잘린다. 시간 축 + 칸 하나도 못 보일 만큼 좁으면 숨긴다
 *   그보다 좁으면: GNB가 스스로 접히고, 펼치면 Dimmer 위에 뜬다(GNB Overlay). 인박스 일정을 끌기 시작하면 잠깐 접었다가 놓으면 다시 편다.
 *     뜬 GNB의 너비는 화면 가로 - --layout-gnb-overlay-margin(32)까지 넓힐 수 있다
 *   타임블록을 숨긴 뒤에는 투두리스트가 남는 가로를 채우고 최소 너비까지 줄어든다 (Today Panel Fluid)
 */
/** 처음 로그인하면 만들어 주는 기본 카테고리 이름 (lib/db seedCategories). 이 밖의 이름이 있으면 사용자가 직접 더한 것이다 */
const DEFAULT_CATEGORY_NAMES = DEFAULT_CATEGORIES.map((c) => c.name);
/** 첫 사용 안내의 동작 단계 (주인공의 값으로 정한다) */
const ONBOARDING_ACTION_STEPS = ["write", "today", "time", "adjust", "check"] as const;
/** 건너뛴 뒤 도움말(?) 옆 안내가 보이는 시간 (PRD 5장 "3초"). Tab 전환 안내는 시간으로 사라지지 않는다 (2026-12-16) */
const ONBOARDING_HELP_MS = 3000;
/** 자동 시연 (PRD 5장 "첫 사용 안내", 2026-12-15) */
/** 적기 단계에서 저절로 적는 글 (랜딩 시연과 같은 일정. 제목/설명 나눔을 보여 준다) */
const ONBOARDING_DRAFT = "회의 자료 준비/오후 2시 전까지";
/** 끄는 시연: 원래 자리에서 들려 있는 시간, 놓을 자리까지 움직이는 시간 (ms) */
const ONBOARDING_LIFT_MS = 250;
const ONBOARDING_DRAG_MS = 900;
/** 투두로 끄는 시연에서 놓을 자리(Today Row Empty)가 펼쳐지기 시작하는 때: 움직이는 시간 중 이 비율쯤 손에 든 일정이 투두리스트에 들어선다 (2026-12-16) */
const ONBOARDING_HOVER_AT = 0.4;
/** 시간표에 놓을 시각: 13:00(설명 "오후 2시 전까지"), 겹치면 09:00부터 한 시간씩 2시간 반이 비어 있는 첫 시각 */
const ONBOARDING_SLOT_HOURS = [13, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21];
/** 놓은 뒤 늘일 길이(분)와, 15분씩 늘이는 간격·늘이기 전 쉼 (ms). 1시간 → 2시간 반 (2026-12-16. 끄는 모습이 잘 보이게 1시간 반 → 3시간 반으로 늘였다가 같은 날 2시간 반으로) */
const ONBOARDING_RESIZE_TO = 150;
const ONBOARDING_RESIZE_STEP_MS = 250;
const ONBOARDING_RESIZE_PAUSE_MS = 450;
/** 길이 늘이기 시연의 커서: 아래 끝을 잡고 멈추는 시간, 나타나고 사라지는 시간 (2026-12-15) */
const ONBOARDING_CURSOR_GRAB_MS = 400;
const ONBOARDING_CURSOR_FADE_MS = 150;
/** 커서 그림(public/assets/landing/cursor.svg, 28×28)에서 화살표 끝의 자리 */
const CURSOR_TIP = { x: 5, y: 3.5 };
/** 체크 단계에서 체크박스가 저절로 진행중이 되기까지 (ms) */
const ONBOARDING_CHECK_MS = 700;
/** 시연이 끝나지 않을 때(대상을 못 찾음 등) 막을 걷는 시간 (ms) */
const ONBOARDING_DEMO_LIMIT_MS = 8000;

type HomeProps = {
  /**
   * 온보딩(Compositions/Onboarding)을 보일지 (2026-12-14). 주지 않으면 로그인한 사용자가 아직 끝내지 않았을 때(설정 onboardingDone)만 보인다.
   * true면 늘 처음 단계부터 보여 준다(스토리용)
   */
  onboarding?: boolean;
};

export function Home({ onboarding }: HomeProps = {}) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const taskActions = useTaskActions();
  // 일정 데이터는 화면 공용 저장소(lib/task-store)에 있다. 설정 화면 GNB 인박스와 같은 데이터를 쓴다
  const { tasks, setTasks, categories: CATEGORIES, today: TODAY, now, justAddedIds, addTask, toggleStar, cycleStatus, notify, revealedId, mode } =
    useTaskStore();
  // 설정(Supabase user_metadata): 바뀌면 홈 전체를 다시 그려 정렬·시각 표기·시간표 범위 등에 바로 반영한다
  const { settings, updateSettings } = useSettings();

  // 패널 너비 조절 (2026-12-04): GNB(인박스 탭일 때만)·투두리스트의 오른쪽 끝을 끌어 넓힌다.
  // 기본 너비가 최소, 넓힌 만큼 타임블록이 줄어들고 타임블록은 --layout-timetable-min-width 아래로 줄지 않는다.
  // 끄는 동안은 CSS 변수만 바꾸고(다시 그리지 않음), 놓으면 설정(inboxWidth·todayWidth)에 저장한다
  const mainRef = useRef<HTMLElement>(null);
  const [gnbPanel, setGnbPanel] = useState<GnbTab | "collapsed">(settings.firstTab);
  /**
   * 첫 사용 안내 (PRD 5장, 2026-12-15 흐름 다시 정함): 사용자가 적은 일정 하나(주인공)를 따라가며 직접 해 본다.
   *   start(시작 카드) → write(적기) → today(투두로) → time(시간표로) → adjust(시간 조정) → check(진행중, 시작하기로 끝)
   *   동작 단계는 주인공의 값으로 정한다: 없으면 write, 날짜 없으면 today, 시작 시각 없으면 time,
   *   시간 조정의 다음을 아직 안 눌렀으면 adjust(시간표가 안 보이면 time·adjust를 건너뜀), 그 밖은 check.
   *   조건이 맞는 단계는 건너뛰고, 주인공이 지워지거나 인박스로 돌아가면 그 단계로 돌아간다.
   *   건너뛰기(시작 카드)·시작하기(마지막)면 설정(onboardingDone)에 남긴다. 건너뛰면 도움말(?) 옆에 잠깐 help를 띄운다. ?를 누르면 시작 카드부터
   */
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStepId | null>(null);
  const [heroId, setHeroId] = useState<string | null>(null);
  const wantsOnboarding = onboarding ?? (mode === "user" && !settings.onboardingDone);
  useEffect(() => {
    if (wantsOnboarding) setOnboardingStep((current) => current ?? "start");
  }, [wantsOnboarding]);
  // 자동 시연 중인 단계 (그동안 Onboarding Blocker가 조작을 막는다). 적기 시연에서 GNB에 넘길 글. 시간 조정 단계를 넘겼는지
  const [demo, setDemo] = useState<OnboardingStepId | null>(null);
  const [autoDraft, setAutoDraft] = useState<string | null>(null);
  const [adjustDone, setAdjustDone] = useState(false);
  // GNB 편지 버튼: 개발자에게 메시지 보내기 (Feedback Dialog, 2026-12-16)
  const { openFeedback, feedbackDialog } = useFeedbackDialog();
  const startOnboarding = () => {
    setHeroId(null);
    setDemo(null);
    setAutoDraft(null);
    setAdjustDone(false);
    setOnboardingStep("start");
  };
  const endOnboarding = (next: OnboardingStepId | null) => {
    setOnboardingStep(next);
    setHeroId(null);
    setDemo(null);
    setAutoDraft(null);
    if (!settings.onboardingDone) updateSettings({ onboardingDone: true });
  };
  // 마지막 시작하기: 처음 끝냈으면 패널 전환 옆에 "Tab 버튼으로 전환"을 한 번 띄운다 (2026-12-16). ?로 다시 본 뒤에는 띄우지 않는다
  const finishOnboarding = () => {
    // 마지막 단계까지 했다 (분석 이벤트 Onboarding Completed. 건너뛰기는 세지 않는다)
    trackOnboardingCompleted();
    endOnboarding(settings.onboardingDone ? null : "tab");
  };
  const skipOnboarding = () => endOnboarding("help");
  // help는 몇 초 뒤 저절로 사라진다
  useEffect(() => {
    if (onboardingStep !== "help") return;
    const timer = window.setTimeout(() => setOnboardingStep((current) => (current === "help" ? null : current)), ONBOARDING_HELP_MS);
    return () => window.clearTimeout(timer);
  }, [onboardingStep]);
  // tab은 Tab 키를 누르거나 화면 어디든 누를 때까지 남는다 (2026-12-16, 이전에는 3초)
  useEffect(() => {
    if (onboardingStep !== "tab") return;
    const hide = () => setOnboardingStep((current) => (current === "tab" ? null : current));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") hide();
    };
    window.addEventListener("pointerdown", hide, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", hide, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [onboardingStep]);
  // 적기 단계에 들어올 때 있던 일정. 그 뒤 새로 생긴 인박스 일정이 주인공이 된다
  const onboardingBefore = useRef<Set<string> | null>(null);
  // 화면 가로에 따른 배치: compact(좁은 화면, GNB Overlay), timeblock(타임블록을 보일 자리가 있는지)
  const [layout, setLayout] = useState({ compact: false, timeblock: true });
  // GNB 접힘: 넓은 화면에서 사용자가 정한 값(wide)과 좁은 화면에서의 값(compact, 기본 접힘)을 따로 기억한다
  const [gnbCollapsed, setGnbCollapsed] = useState({ wide: false, compact: true });
  // Overlay로 뜬 인박스에서 일정을 끄는 동안: Dimmer를 걷고 잠깐 접는다. 놓으면 다시 편다
  const [dragCollapsed, setDragCollapsed] = useState(false);
  const collapsed = dragCollapsed || (layout.compact ? gnbCollapsed.compact : gnbCollapsed.wide);
  // 첫 사용 안내: 동작 단계(write~check) 동안 주인공의 값으로 단계를 정한다
  const onboardingAction = onboardingStep !== null && (ONBOARDING_ACTION_STEPS as readonly string[]).includes(onboardingStep);
  useEffect(() => {
    if (!onboardingAction) {
      onboardingBefore.current = null;
      return;
    }
    // 끄는 시연·체크 시연 중에는 단계를 바꾸지 않는다 (끝난 뒤 한 번에 정한다)
    if (demo && demo !== "write") return;
    let hero = heroId ? tasks.find((t) => t.id === heroId) : undefined;
    if (!hero) {
      // 주인공이 없거나 지워졌으면 적기부터. 지금 있는 일정을 기억해 두고, 그 뒤 새로 생긴 인박스 일정을 주인공으로 삼는다
      if (heroId || !onboardingBefore.current) onboardingBefore.current = new Set(tasks.map((t) => t.id));
      const before = onboardingBefore.current;
      const fresh = tasks.find((t) => !t.date && !before.has(t.id));
      if (heroId) setHeroId(null);
      if (!fresh) {
        if (onboardingStep !== "write") setOnboardingStep("write");
        return;
      }
      hero = fresh;
      setHeroId(fresh.id);
      // 적기 시연이 추가한 일정이 주인공이 되면 시연이 끝난다
      if (demo === "write") {
        setDemo(null);
        setAutoDraft(null);
      }
    }
    // 시간표가 안 보이면 시간에·시간 조정을 건너뛴다. 체크는 시작하기를 누를 때까지 머문다
    const next: OnboardingStepId = !hero.date
      ? "today"
      : !layout.timeblock
        ? "check"
        : !hero.startTime
          ? "time"
          : !adjustDone
            ? "adjust"
            : "check";
    if (next !== onboardingStep) setOnboardingStep(next);
  }, [onboardingAction, onboardingStep, heroId, tasks, layout.timeblock, demo, adjustDone]);
  /**
   * 이전 (2026-12-15): 단계마다 들어올 때의 모습(일정·주인공·투데이 날짜)을 남겨 두고, 이전을 누르면 앞 단계의 그 모습으로 돌린다.
   * 온보딩 동안 뒤 화면은 누를 수 없어(Blocker) 일정은 온보딩으로만 바뀌니, 되돌려도 사용자가 바꾼 것을 잃지 않는다
   */
  type OnboardingSnapshot = { tasks: Task[]; heroId: string | null; adjustDone: boolean; before: Set<string> | null; date: string };
  const onboardingSnapshots = useRef<Partial<Record<OnboardingStepId, OnboardingSnapshot>>>({});
  useEffect(() => {
    if (!onboardingStep || !(ONBOARDING_ACTION_STEPS as readonly string[]).includes(onboardingStep)) {
      if (!onboardingStep || onboardingStep === "help") onboardingSnapshots.current = {};
      return;
    }
    onboardingSnapshots.current[onboardingStep] ??= {
      tasks: tasksRef.current,
      heroId,
      adjustDone,
      before: onboardingBefore.current,
      date: selectedDate,
    };
    // 단계가 바뀔 때의 모습만 남긴다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingStep]);
  const ONBOARDING_ORDER = ["start", ...ONBOARDING_ACTION_STEPS] as OnboardingStepId[];
  const prevOnboarding = () => {
    if (!onboardingStep) return;
    const index = ONBOARDING_ORDER.indexOf(onboardingStep);
    // 앞 단계 중 거쳐 온 단계(시간표가 안 보여 건너뛴 단계는 빼고). 적기 앞은 시작 카드
    const target = ONBOARDING_ORDER.slice(0, index).reverse().find((s) => s === "start" || onboardingSnapshots.current[s]);
    if (target) restoreOnboarding(target);
  };
  /** 앞 단계로: 그 단계에 들어올 때의 모습으로 돌린다 */
  const restoreOnboarding = (target: OnboardingStepId) => {
    const order = ONBOARDING_ORDER;
    // 돌아갈 단계 뒤에 남긴 모습은 버린다 (다시 들어오면 새로 남긴다)
    for (const s of order.slice(order.indexOf(target) + 1)) delete onboardingSnapshots.current[s];
    const snap = target === "start" ? onboardingSnapshots.current.write : onboardingSnapshots.current[target];
    if (target === "start") delete onboardingSnapshots.current.write;
    if (snap) {
      setTasks(snap.tasks);
      setHeroId(snap.heroId);
      setAdjustDone(snap.adjustDone);
      onboardingBefore.current = snap.before;
      setDate(snap.date);
    }
    setOnboardingStep(target);
  };
  /**
   * 숫자(1~5)로 단계 고르기 (2026-12-15): 앞 단계면 그 모습으로 돌리고, 뒤 단계면 그 사이 단계들의 결과(적기·투두로·시간표로)를
   * 움직임 없이 한 번에 채운 뒤 건너간다. 지나간 단계의 모습도 남겨 이전으로 하나씩 돌아올 수 있다
   */
  const selectOnboardingStep = (target: OnboardingStepId) => {
    if (!onboardingStep || demo) return;
    const from = ONBOARDING_ORDER.indexOf(onboardingStep);
    const to = ONBOARDING_ORDER.indexOf(target);
    if (to < from) return restoreOnboarding(target);
    if (to === from) return;
    let all = tasksRef.current;
    let hero = heroId ? all.find((t) => t.id === heroId) : undefined;
    const date = selectedDate;
    const snaps = onboardingSnapshots.current;
    for (const step of ONBOARDING_ORDER.slice(Math.max(from, 1), to)) {
      if (step === "write" && !onboardingBefore.current) onboardingBefore.current = new Set(all.map((t) => t.id));
      snaps[step] ??= { tasks: all, heroId: hero?.id ?? null, adjustDone: false, before: onboardingBefore.current, date };
      if (step === "write" && !hero) {
        hero = createInboxTask(parseTaskInput(ONBOARDING_DRAFT)!);
        all = [hero, ...all];
      } else if (step === "today" && hero && !hero.date) {
        all = applyDrop(all, hero.id, { kind: "today", categoryId: "", beforeId: null }, date, { copy: false, from: "inbox" });
      } else if (step === "time" && hero && !hero.startTime && layout.timeblock) {
        const slot = onboardingSlot(all, hero, date);
        if (slot) all = slot.tasks;
      }
      const id = hero?.id;
      hero = all.find((t) => t.id === id);
    }
    if (!hero) return;
    setTasks(all);
    setHeroId(hero.id);
    setAdjustDone(target === "check");
    setOnboardingStep(target);
  };
  // 적기 단계: 패널을 펴고 인박스 탭을 연다 (GNB enterTab)
  useEffect(() => {
    if (onboardingStep === "write") setGnbCollapsed((prev) => ({ ...prev, wide: false, compact: false }));
  }, [onboardingStep]);
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const px = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
    const update = () => {
      // 홈이 놓인 가로(보통 화면 가로)로 정한다. 고정 너비 무대(스토리·랜딩 시연) 안에서는 그 무대 너비를 따른다
      const compact = main.clientWidth < px("--layout-compact-width");
      const gap = px("--layout-panel-gap");
      // GNB가 차지하는 자리(Overlay면 접힌 너비)와 투두리스트의 정해진 너비를 빼고 남는 가로
      const gnb = main.firstElementChild?.getBoundingClientRect().width ?? 0;
      const free = main.clientWidth - gap * 4 - gnb - px("--layout-today-width");
      const timeblock = free >= px("--layout-time-axis-width") + px("--size-time-cell-min-w");
      setLayout((prev) => (prev.compact === compact && prev.timeblock === timeblock ? prev : { compact, timeblock }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    // GNB 너비(탭 전환·접기)와 투두리스트 너비(손잡이)가 바뀔 때도 다시 잰다
    for (const child of main.children) observer.observe(child);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  const [resizing, setResizing] = useState(false);
  const resize = useRef<{ start: number; min: number; max: number; width: number } | null>(null);
  type PanelKey = "inbox" | "today";
  const PANEL = {
    inbox: { cssVar: "--layout-gnb-width", minVar: "--layout-gnb-min-width", setting: "inboxWidth", el: () => mainRef.current?.querySelector<HTMLElement>("aside") },
    today: { cssVar: "--layout-today-width", minVar: "--layout-today-min-width", setting: "todayWidth", el: () => mainRef.current?.querySelectorAll<HTMLElement>(":scope > section")[0] },
  } as const;
  const measure = (key: PanelKey) => {
    const root = getComputedStyle(document.documentElement);
    const px = (name: string) => parseFloat(root.getPropertyValue(name)) || 0;
    const start = PANEL[key].el()?.getBoundingClientRect().width ?? 0;
    const timetable = mainRef.current?.querySelectorAll<HTMLElement>(":scope > section")[1]?.getBoundingClientRect().width ?? 0;
    const min = px(PANEL[key].minVar);
    // Overlay로 뜬 GNB: 화면 가로에서 --layout-gnb-overlay-margin을 뺀 너비까지
    if (key === "inbox" && layout.compact)
      return { start, min, max: Math.max(min, (mainRef.current?.clientWidth ?? window.innerWidth) - px("--layout-gnb-overlay-margin")), width: start };
    // 타임블록이 최소 너비까지 줄어드는 만큼만 넓힐 수 있다 (이미 그보다 좁으면 넓힐 수 없고 줄일 수만 있다)
    return { start, min, max: Math.max(min, start + Math.max(0, timetable - px("--layout-timetable-min-width"))), width: start };
  };
  const clampWidth = (w: number, r: { min: number; max: number }) => Math.round(Math.min(r.max, Math.max(r.min, w)));
  const save = (key: PanelKey, w: number, min: number) => updateSettings({ [PANEL[key].setting]: w <= min ? 0 : w });
  const handleProps = (key: PanelKey) => ({
    onResizeStart: () => {
      resize.current = measure(key);
      setResizing(true);
    },
    onResize: (dx: number) => {
      const r = resize.current;
      if (!r) return;
      r.width = clampWidth(r.start + dx, r);
      applyPanelWidth(PANEL[key].cssVar, r.width);
    },
    onResizeEnd: () => {
      const r = resize.current;
      resize.current = null;
      setResizing(false);
      if (r) save(key, r.width, r.min);
    },
    onStep: (dx: number) => {
      const r = measure(key);
      const w = clampWidth(r.start + dx, r);
      applyPanelWidth(PANEL[key].cssVar, w);
      save(key, w, r.min);
    },
    // 더블클릭: 기본(최소) 너비로
    onReset: () => {
      applyPanelWidth(PANEL[key].cssVar, 0);
      updateSettings({ [PANEL[key].setting]: 0 });
    },
  });

  // 투데이가 보고 있는 날짜. 미니 캘린더·투데이 헤더(이전/다음/오늘)로 바꾸고, 타임블록은 그 날짜가 든 기간을 보여 준다 (PRD 5장)
  const [selectedDate, setDate] = useState(TODAY);
  // 찾아가기: 날짜가 있는 일정이면 투두리스트와 타임블록을 그 날짜로 옮긴다 (행·블록은 잠깐 Focused로 보인다)
  // 타임블록 보기: 3일·5일·주·월 (2026-12-04). 처음은 설정 > 화면 > 기본 캘린더 뷰
  const [view, setViewState] = useState<TimelineView>(settings.view);
  useEffect(() => setViewState(settings.view), [settings.view]);
  // 타임블록이 보여 주는 기간의 첫날 (일수는 보기가 정한다). 투데이 날짜와 따로 움직일 수 있다 (타임블록의 이전/다음)
  // 미니 캘린더로 날짜를 고르면 타임블록도 그 날짜가 든 기간으로 따라간다. 투데이 헤더의 이전·다음·오늘은 투데이만 옮긴다
  const [timelineStart, setTimelineStart] = useState(() => viewStart(settings.view, TODAY));
  // 로그인해 오늘이 실제 날짜로 바뀌면(데모 → 사용자 데이터) 투데이·타임블록도 오늘로 옮긴다
  useEffect(() => {
    setDate(TODAY);
    setTimelineStart(viewStart(view, TODAY));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [TODAY]);
  // 찾아가기: 날짜가 있는 일정이면 투두리스트와 타임블록을 그 날짜로 옮긴다 (행·블록은 잠깐 Focused로 보인다)
  const revealDate = revealedId ? tasks.find((t) => t.id === revealedId)?.date : undefined;
  useEffect(() => {
    if (!revealDate) return;
    setDate(revealDate);
    setTimelineStart(viewStart(view, revealDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealDate]);
  // 보기를 바꾸면 투데이 날짜가 든 기간으로 다시 맞춘다
  useEffect(() => {
    setTimelineStart(viewStart(view, selectedDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);
  const setSelectedDate = (next: string | ((date: string) => string)) => {
    const date = typeof next === "function" ? next(selectedDate) : next;
    setDate(date);
    setTimelineStart(viewStart(view, date));
  };
  const timelineDays = viewDays(view, timelineStart);
  // 첫 사용 안내: 주인공이 다른 날짜에 놓이면(시간표의 다른 날 칸) 투두리스트만 그 날짜로 옮겨 다음 단계가 가리킬 행이 보이게 한다
  const heroDate = heroId ? tasks.find((t) => t.id === heroId)?.date : undefined;
  useEffect(() => {
    if (onboardingAction && heroDate && heroDate !== selectedDate) setDate(heroDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingAction, heroDate]);

  /**
   * 자동 시연 (PRD 5장 "첫 사용 안내", 2026-12-15): 1~3단계의 다음, 4단계 다음 뒤 체크.
   *   write: GNB autoDraft로 입력칸에 한 글자씩 적고 보내기 → 새 인박스 일정이 주인공
   *   today: 손에 든 일정(Task Item Inbox Pressed)이 인박스 행에서 투두리스트 기본 그룹 끝으로 움직인 뒤 그대로 옮긴다
   *   time: 손에 든 일정(Task Item Today Pressed)이 투두 행에서 시간표 칸으로 움직인 뒤 놓고, 아래 끝을 15분씩 당겨 1시간 반으로
   *   check: 체크박스가 저절로 진행중이 된다
   *   놓을 자리를 못 찾거나 움직임을 줄이는 설정이면 움직임 없이 값만 바꾼다. 인박스 일정 남기기 설정과 상관없이 옮긴다
   */
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const [ghost, setGhost] = useState<{
    task: Task;
    type: "inbox" | "today";
    from: { x: number; y: number; width: number };
    to: { x: number; y: number; width: number };
    /** 손에 든 일정이 놓을 패널에 들어섰을 때 (놓을 자리를 펼친다) */
    onHover?: () => void;
    /** 다 움직였을 때. held = 손에 든 일정의 마지막 자리 */
    onDrop: (held: DOMRect | undefined) => void;
  } | null>(null);
  /** 투두로 끄는 시연의 놓을 자리와 내려앉을 자리 (TaskList TodayDemoDropContext) */
  const [demoDrop, setDemoDrop] = useState<{ slot: { categoryId: string } | null; landing: { id: string; top: number; left: number } | null }>({
    slot: null,
    landing: null,
  });
  const ghostRef = useRef<HTMLDivElement>(null);
  /** 길이 늘이기 시연의 커서: (x, y)에서 나타나 잠깐 멈췄다가 duration 동안 dy만큼 내려간다 */
  const [demoCursor, setDemoCursor] = useState<{ x: number; y: number; dy: number; duration: number } | null>(null);
  const cursorRef = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const el = cursorRef.current;
    if (!demoCursor || !el) return;
    const appear = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ONBOARDING_CURSOR_FADE_MS, fill: "forwards" });
    const move = el.animate([{ transform: "translateY(0px)" }, { transform: `translateY(${demoCursor.dy}px)` }], {
      duration: demoCursor.duration,
      delay: ONBOARDING_CURSOR_GRAB_MS,
      easing: "linear",
      fill: "forwards",
    });
    return () => {
      appear.cancel();
      move.cancel();
    };
  }, [demoCursor]);
  /** 커서를 서서히 지운 뒤 done */
  const hideDemoCursor = (done: () => void) => {
    const el = cursorRef.current;
    if (!el) {
      setDemoCursor(null);
      return done();
    }
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ONBOARDING_CURSOR_FADE_MS, fill: "forwards" }).onfinish = () => {
      setDemoCursor(null);
      done();
    };
  };
  useLayoutEffect(() => {
    const el = ghostRef.current;
    if (!ghost || !el) return;
    const animation = el.animate(
      [
        { transform: "translate(0px, 0px)", width: `${ghost.from.width}px` },
        { transform: `translate(${ghost.to.x - ghost.from.x}px, ${ghost.to.y - ghost.from.y}px)`, width: `${ghost.to.width}px` },
      ],
      { duration: ONBOARDING_DRAG_MS, delay: ONBOARDING_LIFT_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    animation.onfinish = () => ghost.onDrop(el.getBoundingClientRect());
    const hover = ghost.onHover && window.setTimeout(ghost.onHover, ONBOARDING_LIFT_MS + ONBOARDING_DRAG_MS * ONBOARDING_HOVER_AT);
    return () => {
      animation.cancel();
      if (hover) window.clearTimeout(hover);
    };
  }, [ghost]);
  // 시연이 어떤 이유로 끝나지 않아도 막은 걷힌다
  useEffect(() => {
    if (!demo) return;
    const timer = window.setTimeout(() => {
      setDemo(null);
      setAutoDraft(null);
      setGhost(null);
      setDemoCursor(null);
      setDemoDrop({ slot: null, landing: null });
    }, ONBOARDING_DEMO_LIMIT_MS);
    return () => window.clearTimeout(timer);
  }, [demo]);
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** 끄는 시연: from 요소에서 to 자리로 손에 든 일정을 움직인 뒤 commit. 못 찾으면 바로 commit */
  const playDrag = (
    task: Task,
    type: "inbox" | "today",
    source: Element | null,
    target: Element | null,
    commit: (held?: DOMRect) => void,
    toTop: (r: DOMRect) => number,
    onHover?: () => void,
  ) => {
    if (!source || !target || reduceMotion()) return commit();
    target.scrollIntoView({ block: "nearest" });
    requestAnimationFrame(() => {
      const s = source.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      setGhost({
        task,
        type,
        from: { x: s.left, y: s.top, width: s.width },
        to: { x: t.left, y: toTop(t), width: t.width },
        onHover,
        onDrop: (held) => {
          setGhost(null);
          commit(held);
        },
      });
    });
  };
  const playToday = (hero: Task) => {
    setDemo("today");
    // 놓으면 펼쳐 둔 놓을 자리에 들어가고, 손에 들려 있던 자리에서 내려앉는다 (실제 드래그와 같다, 2026-12-16)
    const commit = (held?: DOMRect) => {
      setTasks(applyDrop(tasksRef.current, hero.id, { kind: "today", categoryId: "", beforeId: null }, selectedDate, { copy: false, from: "inbox" }));
      setDemoDrop({ slot: null, landing: held ? { id: hero.id, top: held.top, left: held.left } : null });
      setDemo(null);
    };
    playDrag(
      hero,
      "inbox",
      document.querySelector(`[data-onboarding="inbox-row"][data-task-id="${hero.id}"]`),
      document.querySelector('[data-onboarding="today-group"][data-category-id=""]'),
      commit,
      // 기본 그룹 끝(그룹 아래)에 놓인다. 놓을 자리는 그룹 끝에 펼쳐지니 자리의 위쪽이 지금 그룹 아래와 같다
      (r) => r.bottom,
      // 투두리스트에 들어서면 실제 드래그처럼 그 자리에 놓을 자리(Today Row Empty)가 펼쳐지고 아래 그룹이 비켜 준다
      () => setDemoDrop({ slot: { categoryId: "" }, landing: null }),
    );
  };
  /**
   * 시간표에 놓을 자리: 2시간 반까지 늘여도 겹치지 않는 첫 시각, 없으면 놓을 수만 있는 첫 시각.
   * tasks = 그 시각에 놓고 늘일 수 있는 만큼(최대 2시간 반) 늘인 결과 (숫자로 건너뛸 때 쓴다)
   */
  function onboardingSlot(all: Task[], hero: Task, fallbackDate: string) {
    const date = hero.date ?? fallbackDate;
    const length = newBlockMinutes();
    const dropAt = (start: number) =>
      applyDrop(all, hero.id, { kind: "timeblock", slot: { date, start: fromMinutes(start) } }, fallbackDate, { copy: false, from: "today" });
    const withLength = (m: number, minutes: number) =>
      dropAt(m).map((t) => (t.id === hero.id ? { ...t, endTime: fromMinutes(m + minutes) } : t));
    const long = Math.max(length, ONBOARDING_RESIZE_TO);
    const hours = ONBOARDING_SLOT_HOURS.map((h) => h * 60);
    const fitLong = hours.find((m) => !hasTimeConflict(all, withLength(m, long)));
    if (fitLong !== undefined) return { date, start: fitLong, dropAt, tasks: withLength(fitLong, long) };
    const fit = hours.find((m) => !hasTimeConflict(all, dropAt(m)));
    return fit === undefined ? null : { date, start: fit, dropAt, tasks: dropAt(fit) };
  }
  const playTime = (hero: Task) => {
    const slot = onboardingSlot(tasksRef.current, hero, selectedDate);
    if (!slot) return;
    const { date, start, dropAt } = slot;
    const length = newBlockMinutes();
    setDemo("time");
    const cell = document.querySelector(`[aria-label="${date} ${fromMinutes(start)}에 일정 추가"]`);
    cell?.scrollIntoView({ block: "center" });
    // 놓은 뒤 커서가 아래 끝을 잡아 끌어 내리고, 블록은 실제 길이 조절처럼 15분씩 늘어난다
    const finish = () => hideDemoCursor(() => setDemo(null));
    const stretch = (end: number) => {
      if (end > start + ONBOARDING_RESIZE_TO || reduceMotion()) {
        if (reduceMotion()) stretchTo(start + Math.max(length, ONBOARDING_RESIZE_TO));
        return finish();
      }
      if (!stretchTo(end)) return finish();
      window.setTimeout(() => stretch(end + 15), ONBOARDING_RESIZE_STEP_MS);
    };
    const stretchTo = (end: number) => {
      const current = tasksRef.current;
      const next = current.map((t) => (t.id === hero.id ? { ...t, endTime: fromMinutes(end) } : t));
      if (hasTimeConflict(current, next)) return false;
      setTasks(next);
      return true;
    };
    const commit = () => {
      setTasks(dropAt(start));
      window.setTimeout(() => {
        const block = document.querySelector(`[data-onboarding="timeblock"][data-task-id="${hero.id}"]`);
        const steps = Math.max(0, (start + ONBOARDING_RESIZE_TO - (start + length)) / 15);
        if (!block || steps === 0 || reduceMotion()) return stretch(start + length + 15);
        // 커서는 블록 아래 끝 가운데를 잡는다. 15분만큼의 거리 = 블록 높이 / 길이 × 15
        const r = block.getBoundingClientRect();
        setDemoCursor({ x: r.left + r.width / 2, y: r.bottom - 2, dy: (r.height / length) * 15 * steps, duration: steps * ONBOARDING_RESIZE_STEP_MS });
        window.setTimeout(() => stretch(start + length + 15), ONBOARDING_CURSOR_GRAB_MS + ONBOARDING_RESIZE_STEP_MS);
      }, ONBOARDING_RESIZE_PAUSE_MS);
    };
    playDrag(hero, "today", document.querySelector(`[data-onboarding="today-row"][data-task-id="${hero.id}"]`), cell, commit, (r) => r.top);
  };
  const nextOnboarding = () => {
    const hero = heroId ? tasks.find((t) => t.id === heroId) : undefined;
    if (onboardingStep === "start") setOnboardingStep("write");
    else if (onboardingStep === "write") {
      setDemo("write");
      setAutoDraft(ONBOARDING_DRAFT);
    } else if (onboardingStep === "today" && hero) playToday(hero);
    else if (onboardingStep === "time" && hero) playTime(hero);
    else if (onboardingStep === "adjust") setAdjustDone(true);
    else if (onboardingStep === "check") finishOnboarding();
  };
  // 체크 단계에 들어오면 체크박스가 저절로 진행중이 된다 (이미 바뀌었으면 그대로)
  const heroStatus = heroId ? tasks.find((t) => t.id === heroId)?.status : undefined;
  useEffect(() => {
    if (onboardingStep !== "check" || heroStatus !== "not_started" || !heroId) return;
    setDemo("check");
    const timer = window.setTimeout(() => {
      cycleStatus(heroId);
      setDemo(null);
    }, ONBOARDING_CHECK_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingStep, heroId]);
  // 컨트롤 탭 필터: 켜진 상태·카테고리의 일정만 투데이와 타임블록에 보인다 (인박스는 거르지 않는다)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  // 카테고리 필터: 끈 것만 기억한다. 새 카테고리(로그인 후 읽어 온 것 포함)는 켜진 채로 시작한다
  const [filterOverrides, setCategoryFilter] = useState<CategoryFilter>({});
  const categoryFilter: CategoryFilter = { ...allCategories(CATEGORIES), ...filterOverrides };

  const inbox = tasks.filter((t) => !t.date);
  const scheduled = tasks.filter((t) => t.date && passesFilters(t, statusFilter, categoryFilter));
  const dayTasks = scheduled.filter((t) => t.date === selectedDate);
  const visibleCategories = CATEGORIES.filter((c) => categoryFilter[c.id] !== false);

  // 드래그 (PRD 5장 드래그 규칙): 인박스 행을 투데이의 카테고리 그룹이나 타임블록에 놓는다.
  // 조금(4px) 움직여야 드래그가 시작돼, 별 같은 버튼은 그대로 누를 수 있다
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);
  const handleDragStart = (event: DragStartEvent) => {
    startCopyDrag();
    const data = (event.active.data.current as DragData | undefined) ?? null;
    setDragging(data);
    // Overlay로 뜬 인박스에서 끌기 시작: Dimmer를 걷고 GNB를 접어 투두리스트·타임블록에 놓을 수 있게 한다
    if (layout.compact && data?.from === "inbox") setDragCollapsed(true);
  };
  const draggingCategory = CATEGORIES.find((c) => c.id === dragging?.task.categoryId);
  const draggingColor = draggingCategory && `var(--${draggingCategory.color})`;
  const handleDragEnd = (event: DragEndEvent) => {
    setDragging(null);
    // 놓으면 Dimmer와 인박스가 돌아온다
    setDragCollapsed(false);
    const copyHeld = isCopyHeld();
    endCopyDrag();
    const drop = event.over?.data.current as DropData | undefined;
    const from = (event.active.data.current as DragData | undefined)?.from;
    // 어디서 끈 일정이든 어느 영역에나 놓을 수 있다 (규칙은 lib/drag applyDrop)
    if (!drop) return;
    const id = (event.active.data.current as DragData | undefined)?.task.id;
    if (!id) return;
    // 투두리스트·타임블록 일정을 Alt/Option을 누른 채 놓으면 복사한다 (원래 일정은 그대로)
    // 설정 > 일정 > 인박스 일정 남기기를 켜면, 인박스에서 투두리스트·타임블록으로 옮길 때도 인박스에 그대로 남긴다(복사)
    const copy =
      ((from === "today" || from === "timeblock" || from === "month") && copyHeld) ||
      (from === "inbox" && drop.kind !== "inbox" && settings.keepInboxOnDrop);
    const next = applyDrop(tasks, id, drop, selectedDate, { copy, from });
    // 같은 날 다른 일정과 시간이 겹치면 놓지 않고 알린다
    if (hasTimeConflict(tasks, next)) {
      notify(TIME_CONFLICT_MESSAGE);
      return;
    }
    setTasks(next);
    // 시간표 칸에 놓았다 (분석 이벤트 Task Scheduled). 이미 시간표에 놓인 다른 일정이 있었으면 처음이 아니다
    if (drop.kind === "timeblock" && drop.slot && from && from !== "month") {
      const hadScheduledBefore = tasks.some((t) => t.id !== id && t.startTime && t.endTime);
      trackTaskScheduled(from === "timeblock" ? "timetable" : from, drop.slot.start, hadScheduledBefore);
    }
  };

  return (
    <DndContext
      id="home"
      sensors={sensors}
      // 놓을 자리: 실제 커서가 들어 있는 자리를 지금 화면 위치로 잰다 (lib/drag pointerInside)
      collisionDetection={pointerInside}
      // 끌면서 가장자리에 가면 패널 안(타임블록·목록)만 세로로 스크롤한다.
      // 페이지 전체가 밀리면 놓으려던 그룹·날짜가 포인터 밑에서 빠져나가 버린다
      autoScroll={{
        threshold: { x: 0, y: 0.2 },
        canScroll: (el) => el !== document.scrollingElement && el !== document.body,
      }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        endCopyDrag();
        setDragging(null);
        setDragCollapsed(false);
      }}
    >
    {/* 세로 (2026-12-15): 창 높이에 맞춰 패널이 늘고 준다(목록·시간표는 안에서 스크롤). --layout-home-min-height보다 낮으면 페이지가 스크롤된다.
          max-h-full: 높이가 정해진 틀(스토리북 Height) 안에서는 그 높이를 따른다. 앱(body 높이 auto)에서는 효과가 없다 */}
    <main ref={mainRef} className="relative flex h-dvh max-h-full min-h-[var(--layout-home-min-height)] gap-panel-gap bg-background-alternative p-panel-gap">
      {feedbackDialog}
      <Gnb
        inbox={inbox}
        // 처음 표시할 탭 (설정 > 화면). 홈에 처음 들어올 때만 쓰고, 설정에서 돌아오면 직전 탭을 이어받는다
        defaultTab={settings.firstTab}
        // 아이콘 메뉴: 홈은 캘린더가 Active. 설정을 누르면 설정 화면으로 간다
        activeMenu={leaving ? "setting" : "calendar"}
        onMenuSelect={(menu) => {
          if (menu !== "setting") return;
          // 설정 화면이 뜨기 전에 아이콘 선택부터 옮긴다 (누른 즉시 반응)
          setLeaving(true);
          router.push("/settings/account");
        }}
        onHelp={startOnboarding}
        onFeedback={openFeedback}
        // 첫 사용 안내의 적기 단계: 인박스 탭을 연다
        enterTab={onboardingStep === "write" ? "inbox" : undefined}
        // 적기 단계의 자동 시연: 입력칸에 한 글자씩 적고 보낸다
        autoDraft={autoDraft}
        focusedIds={justAddedIds}
        // 찾아가기(Task Menu "이동", Task Search): 인박스 일정이면 인박스에서 그 행을 보여 준다
        revealId={revealedId}
        // 인박스 선택 모드 (Task Menu "선택"으로 시작, 아래 Action Area의 삭제는 확인 창을 거친다)
        selection={taskActions?.selection ?? null}
        onSelectionChange={taskActions?.setSelection}
        onDeleteSelection={taskActions?.confirmDeleteMany}
        onAddTask={addTask}
        onToggleStar={toggleStar}
        onPanelChange={(next) => {
          // 패널을 바꾸면(Tab·누르기) "Tab 버튼으로 전환" 안내는 할 일을 다 했으니 바로 지운다
          if (next !== gnbPanel) setOnboardingStep((current) => (current === "tab" ? null : current));
          setGnbPanel(next);
        }}
        // 화면이 좁으면 접힌 채로 시작하고, 펼치면 Dimmer 위에 뜬다
        overlay={layout.compact}
        collapsed={collapsed}
        onCollapsedChange={(next) =>
          setGnbCollapsed((prev) => (layout.compact ? { ...prev, compact: next } : { ...prev, wide: next }))
        }
        // 너비를 끄는 동안은 GNB 너비 애니메이션을 끈다 (손을 바로 따라오게)
        className={resizing ? "!transition-none" : undefined}
        control={{
          today: TODAY,
          selectedDate,
          onSelectDate: setSelectedDate,
          timelineStart,
          timelineDays,
          tasks,
          categories: CATEGORIES,
          statusFilter,
          onStatusFilterChange: setStatusFilter,
          categoryFilter,
          onCategoryFilterChange: setCategoryFilter,
          // 카테고리 "관리": 설정 > 카테고리로 간다
          onManageCategories: () => {
            setLeaving(true);
            router.push("/settings/category");
          },
        }}
      />
      {/* GNB 오른쪽 끝: 인박스 탭일 때만 너비를 바꾼다 (컨트롤 탭·접힘이면 고정).
          Overlay로 뜬 GNB는 자리를 차지하지 않으니, 손잡이를 뜬 패널의 오른쪽 끝에 겹쳐 놓는다 */}
      {layout.compact ? (
        gnbPanel === "inbox" && (
          <div className="absolute inset-y-panel-gap left-[calc(var(--layout-panel-gap)*2+var(--layout-gnb-width))] z-40 flex">
            <ResizeHandle ariaLabel="인박스 너비" {...handleProps("inbox")} />
          </div>
        )
      ) : (
        <ResizeHandle ariaLabel="인박스 너비" disable={gnbPanel !== "inbox"} {...handleProps("inbox")} />
      )}
      {/* 카테고리 그룹 + 로 만드는 일정의 날짜 (Today Panel이 Task List에 넘기지 않아 여기서 알려 준다) */}
      <TodayDateContext.Provider value={selectedDate}>
      <TodayDemoDropContext.Provider value={demoDrop}>
      <TodayPanel
        // 화면에 들어올 때 살짝 떠오르며 나타난다 (설정 → 홈 이동이 툭 바뀌지 않게)
        className="animate-panel-enter"
        // 타임블록을 숨긴 뒤에는 남는 가로를 채우고 최소 너비까지 줄어든다
        fluid={!layout.timeblock}
        // 사용자가 직접 더한 카테고리가 없을 때만 "새 카테고리 추가"를 보인다. 누르면 설정 > 카테고리에서 추가 입력란이 바로 열린다
        addCategory={CATEGORIES.every((c) => DEFAULT_CATEGORY_NAMES.includes(c.name))}
        onAddCategory={() => router.push("/settings/category?add=1")}
        date={selectedDate}
        today={TODAY}
        categories={visibleCategories}
        tasks={dayTasks}
        // 투데이 헤더(이전·다음·오늘)는 투데이 날짜만 옮긴다. 타임블록이 보는 주는 그대로 둔다 (2026-12-02 결정)
        onPrev={() => setDate((d) => addDays(d, -1))}
        onNext={() => setDate((d) => addDays(d, 1))}
        onToday={() => setDate(TODAY)}
        onStatusClick={cycleStatus}
        onToggleStar={toggleStar}
      />
      </TodayDemoDropContext.Provider>
      </TodayDateContext.Provider>
      {/* 투두리스트 오른쪽 끝. 타임블록을 숨겼으면 투두리스트가 가로를 채우니 손잡이도 없다 */}
      {layout.timeblock && <ResizeHandle ariaLabel="투두리스트 너비" {...handleProps("today")} />}
      {/* 타임블록: 남는 가로를 채운다. 시간 축 + Time Cell 하나(40)도 못 보일 만큼 좁으면 그리지 않는다 */}
      {layout.timeblock && (
      <TimeblockPanel
        className="animate-panel-enter"
        weekStart={timelineStart}
        view={view}
        onViewChange={setViewState}
        onPickDate={setSelectedDate}
        today={TODAY}
        categories={CATEGORIES}
        tasks={scheduled}
        now={now}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onToday={() => setTimelineStart(viewStart(view, TODAY))}
        onPrevWeek={() => setTimelineStart((d) => shiftView(view, d, -1))}
        onNextWeek={() => setTimelineStart((d) => shiftView(view, d, 1))}
        // 길이 조절도 같은 날 다른 일정과 겹치면 바꾸지 않고 알린다 (드래그·상세와 같은 규칙, 2026-12-04)
        onResizeTask={(id, endTime) => {
          const next = tasks.map((t) => (t.id === id ? { ...t, endTime } : t));
          if (hasTimeConflict(tasks, next)) return notify(TIME_CONFLICT_MESSAGE);
          setTasks(next);
        }}
      />
      )}
      {/* 첫 사용 안내: 주인공 일정을 따라가는 말풍선 + 어두운 막. 그 동작을 실제로 하면 다음 단계로 넘어간다 */}
      <Onboarding
        step={onboardingStep}
        taskId={heroId}
        onSkip={skipOnboarding}
        onNext={nextOnboarding}
        onPrev={prevOnboarding}
        onSelectStep={selectOnboardingStep}
        playing={demo !== null}
      />
      {/* 자동 시연의 손에 든 일정: 실제 드래그와 같은 Task Item Pressed가 원래 행에서 놓을 자리로 움직인다 */}
      {ghost &&
        createPortal(
          <div
            ref={ghostRef}
            aria-hidden
            className="pointer-events-none fixed z-50"
            style={{ left: ghost.from.x, top: ghost.from.y, width: ghost.from.width }}
          >
            <TaskItem
              type={ghost.type}
              interaction="pressed"
              status={ghost.type === "today" ? ghost.task.status : undefined}
              title={ghost.task.title}
              caption={taskCaption(ghost.task, TODAY)}
              favorite={ghost.task.isStarred}
              color={ghost.type === "today" ? CATEGORIES.find((c) => c.id === ghost.task.categoryId)?.color && `var(--${CATEGORIES.find((c) => c.id === ghost.task.categoryId)?.color})` : undefined}
            />
          </div>,
          document.body,
        )}
      {/* 길이 늘이기 시연의 마우스 커서 (랜딩과 같은 그림). 화살표 끝이 블록 아래 끝에 닿는다 */}
      {demoCursor &&
        createPortal(
          // eslint-disable-next-line @next/next/no-img-element -- 고정 그림(SVG)이라 next/image 최적화가 필요 없다
          <img
            ref={cursorRef}
            src="/assets/landing/cursor.svg"
            alt=""
            aria-hidden
            className="pointer-events-none fixed z-50 opacity-0"
            style={{ left: demoCursor.x - CURSOR_TIP.x, top: demoCursor.y - CURSOR_TIP.y }}
          />,
          document.body,
        )}
      {/* 손에 들린 일정: Task Item Pressed (Figma 58:98246). 놓으면 그 자리로 바로 옮겨지니 되돌아가는 애니메이션은 없다 */}
      <DragOverlay dropAnimation={null}>
        {dragging?.from === "inbox" && (
          <TaskItem
            type="inbox"
            interaction="pressed"
            title={dragging.task.title}
            caption={taskCaption(dragging.task, TODAY)}
            favorite={dragging.task.isStarred}
            className="cursor-grabbing"
          />
        )}
        {/* 투데이 행·월 뷰 일정: Task Item Today Pressed (Figma 16:28899) */}
        {(dragging?.from === "today" || dragging?.from === "month") && (
          <TaskItem
            type="today"
            interaction="pressed"
            status={dragging.task.status}
            title={dragging.task.title}
            caption={taskCaption(dragging.task, TODAY)}
            favorite={dragging.task.isStarred}
            color={draggingColor}
            className="cursor-grabbing"
          />
        )}
        {/* 시간표 블록: Task Item Timeblock Pressed (Figma 16:39799). 크기는 원래 블록 그대로 */}
        {dragging?.from === "timeblock" && (
          <TaskItem
            type="timeblock"
            interaction="pressed"
            status={dragging.task.status}
            title={dragging.task.title}
            caption={timeRangeLabel(dragging.task.startTime ?? "", dragging.task.endTime ?? "")}
            favorite={dragging.task.isStarred}
            color={draggingColor}
            className="cursor-grabbing"
          />
        )}
      </DragOverlay>
    </main>
    </DndContext>
  );
}
