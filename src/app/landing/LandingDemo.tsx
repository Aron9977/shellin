"use client";
/* eslint-disable @next/next/no-img-element -- 커서는 고정 그림(SVG)이라 next/image 최적화가 필요 없다 */

import { DndContext } from "@dnd-kit/core";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { Gnb } from "@/components/Gnb";
import { TaskItem } from "@/components/TaskItem";
import { TimeblockPanel } from "@/components/TimeblockPanel";
import { TodayPanel } from "@/components/TodayPanel";
import { TodayRow } from "@/components/TodayRow";
import { CATEGORIES, TODAY, WEEK_START, type Task } from "@/data/sample";
import { SettingsOverride } from "@/lib/settings-store";
import { gridRange, timeRangeLabel, todayCaption, toMinutes, weekDates } from "@/lib/schedule";
import { ALL_STATUSES, allCategories, carryOver, parseTaskInput, type TaskDraft } from "@/lib/tasks";

/**
 * 랜딩 데모 (2026-12-10 최종본, PRD 5장 "랜딩 페이지 > 사용 흐름")
 * 실제 홈 화면 컴포넌트(GNB · Today Panel · Time Table)를 그대로 그리고, 커서가 쓰는 모습을 시연한다.
 * 화면은 그림이 아니라 진짜 컴포넌트라 홈이 바뀌면 여기도 같이 바뀐다. 눌러지지는 않는다(inert).
 *
 * scene (Landing이 정한다: 화면에 보이면 0부터 차례로 자동 재생하고, 단계 버튼·장면 점을 누르면 그 장면으로 간다)
 *   -1 처음 모습 (시연 없음, 전체 화면)
 *   1단계 일단 적기     0 전체 화면, 인박스만 밝게
 *                       1 입력창 확대: 한 건을 적고 Enter (아직 목록에 넣지 않는다)
 *                       2 목록 위로 슉 올라간 뒤, 방금 적은 일정이 맨 위로 들어온다. 이어서 네 건 더 빠르게 ("제목/설명" 나눔 포함)
 *   2단계 하루의 시작   3 인박스 일정을 투데이의 업무 그룹에 끌어다 놓는다
 *                       4 전체 화면으로 돌아와 투데이만 밝게, 투데이 패널에 빛이 한 번 지나간다 ("오늘 할 일 완성!")
 *   3단계 시간 정하기   5 투데이 일정을 시간표 14:00에 놓고 아래 끝을 당겨 15:30까지
 *                       6 타임블록을 다음 날 13:00으로 옮긴다 (길이 그대로, 오늘 목록에서 빠짐)
 *   4단계 체크          7 체크박스로 진행중 → 완료. 투데이와 시간표가 같이 바뀐다
 *                       8 진행중으로 둔 일정이 다음 날 목록으로 따라온다 (시간은 비움, 완료 바로 위)
 * 장면마다 시작 상태가 정해져 있어, 어느 장면으로 가든 그 처음부터 보여 준다.
 * 시연이 끝나면 onDone(scene)을 부른다. replay가 바뀌면 같은 장면을 처음부터 다시 한다.
 * 움직임을 줄이는 설정이면 시연 없이 장면의 끝 모습만 보여 준다.
 *
 * 화면 창에 맞추기: 무대(1594×900)를 창을 꽉 채우는 배율로 줄인 뒤, 장면마다 동작이 일어나는 곳(카메라)을
 *   창 가운데에 크게 보여 준다. 카메라가 바뀌면 무대가 옮겨 가며 확대·축소된다. 무대 밖이 보이지는 않는다.
 * 사용자가 할 법한 말은 창 안 아래 가운데에 자막처럼 띄운다.
 * 값·모양은 styles/landing.css
 */
export type LandingDemoScene = -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export const LANDING_SCENE_COUNT = 9;

/** 데모의 오늘과 다음 날, 현재 시각 (시간표의 현재 시각 선) */
const TOMORROW = "2026-10-23";
const NOW: Record<string, string> = { [TODAY]: "11:10", [TOMORROW]: "09:10" };

const task = (t: Pick<Task, "id" | "title"> & Partial<Task>): Task => ({ status: "not_started", isStarred: false, ...t });

/** 1단계에서 적는 글. "/" 뒤는 설명이 된다 (PRD 5장) */
const ENTRIES = [
  { id: "demo-meeting", text: "주간 회의 자료 준비" },
  { id: "demo-cake", text: "엄마 생신 케이크 예약/토요일 픽업" },
  { id: "demo-book", text: "희수한테 책 돌려주기" },
  { id: "demo-coat", text: "세탁소 코트 찾기" },
  { id: "demo-return", text: "택배 반품 접수/금요일까지" },
];
/** 2·3단계에서 옮기는 일정, 다른 날로 옮기는 블록, 4단계에서 체크하는 일정과 이월하는 일정 */
const MOVE_ID = "demo-meeting";
const MOVE_CATEGORY = "work";
const BLOCK = { start: "14:00", first: "15:00", steps: ["15:15", "15:30"] };
const SHIFT_ID = "demo-feedback";
const SHIFT = { date: TOMORROW, start: "13:00", end: "14:00" };
const CHECK_ID = "demo-home";
const CARRY_ID = "demo-presentation";

/** 시연에 쓰는 일정 (사용 흐름의 처음 모습과 첫 화면 미리보기가 같이 쓴다) */
const CHECK_TASK = task({ id: CHECK_ID, title: "서비스 홈 화면 시안 정리", description: "홈 시안 2종 정리", categoryId: "work", date: TODAY, startTime: "09:30", endTime: "11:00", isStarred: true });
const SHIFT_TASK = task({ id: SHIFT_ID, title: "클라이언트 피드백 반영", description: "수정 요청 3건", categoryId: "work", date: TODAY, startTime: "11:30", endTime: "12:30" });
const CARRY_TASK = task({ id: CARRY_ID, title: "인터랙션 과제 발표 준비", description: "발표 자료와 시연", categoryId: "study", date: TODAY, startTime: "16:00", endTime: "17:30", dueDate: "2026-10-24" });

/** 첫 화면 미리보기에만 더하는 카테고리 (시간표가 알록달록하게). 사용 흐름 시연은 홈과 같은 CATEGORIES */
const PREVIEW_CATEGORIES = [
  ...CATEGORIES,
  { id: "workout", name: "운동", color: "status-positive" },
  { id: "meet", name: "약속", color: "denotives-orange" },
];
const dayOf = (n: number) => `2026-10-${String(n).padStart(2, "0")}`;
/** 시연 없는 미리보기(첫 화면)의 모습: 설명·중요 표시가 붙은 인박스, 여러 색의 타임블록이 꽉 찬 한 주 */
const PREVIEW: Task[] = [
  // 인박스: 설명이 붙은 일정과 중요 표시가 섞여 있다
  task({ id: "p-research", title: "경쟁 서비스 UX 리서치", description: "캘린더 앱 3곳 온보딩 비교", isStarred: true }),
  task({ id: "p-cake", title: "엄마 생신 케이크 예약", description: "토요일 오후 픽업", isStarred: true }),
  task({ id: "p-portfolio", title: "포트폴리오 소개글 다듬기", description: "첫 문단을 한 줄로 줄이기" }),
  task({ id: "p-trip", title: "주말 여행 숙소 알아보기", description: "강릉 바다 보이는 곳", isStarred: true }),
  task({ id: "p-token", title: "디자인 시스템 토큰 점검", description: "컬러·간격 변수 정리" }),
  task({ id: "p-hospital", title: "병원 예약 확인", description: "금요일 오전 되는지" }),
  task({ id: "p-book", title: "책 읽기 20페이지" }),
  task({ id: "p-gift", title: "집들이 선물 고르기", description: "디퓨저나 와인", isStarred: true }),
  // 투데이 (10/22)
  CHECK_TASK,
  SHIFT_TASK,
  CARRY_TASK,
  task({ id: "p-weekly", title: "팀 주간 회의", description: "이번 주 일정 공유", categoryId: "work", date: TODAY, startTime: "14:00", endTime: "15:00", isStarred: true }),
  task({ id: "p-lunch", title: "희수랑 점심", description: "성수 파스타", categoryId: "meet", date: TODAY, startTime: "12:30", endTime: "13:45", isStarred: true }),
  task({ id: "p-pilates", title: "필라테스", categoryId: "workout", date: TODAY, startTime: "07:30", endTime: "08:30", status: "completed" }),
  task({ id: "p-expense", title: "이번 달 지출 내역 정리", categoryId: "personal", date: TODAY }),
  task({ id: "p-walk", title: "아침 산책하며 생각 정리", categoryId: "routine", date: TODAY, status: "completed" }),
  // 같은 주의 다른 날: 여러 색이 고르게 섞이게
  task({ id: "p-mon-plan", title: "주간 계획 세우기", categoryId: "work", date: dayOf(19), startTime: "09:00", endTime: "10:30" }),
  task({ id: "p-mon-class", title: "UX 리서치 수업", categoryId: "study", date: dayOf(19), startTime: "11:00", endTime: "12:30" }),
  task({ id: "p-mon-run", title: "한강 러닝", categoryId: "workout", date: dayOf(19), startTime: "07:30", endTime: "08:30" }),
  task({ id: "p-mon-lunch", title: "팀 점심", categoryId: "meet", date: dayOf(19), startTime: "13:00", endTime: "14:00" }),
  task({ id: "p-tue-draft", title: "시안 작업", categoryId: "work", date: dayOf(20), startTime: "09:30", endTime: "12:00", isStarred: true }),
  task({ id: "p-tue-eng", title: "영어 회화", categoryId: "study", date: dayOf(20), startTime: "13:00", endTime: "14:00" }),
  task({ id: "p-tue-bank", title: "은행 업무", categoryId: "personal", date: dayOf(20), startTime: "14:30", endTime: "15:30" }),
  task({ id: "p-wed-interview", title: "사용자 인터뷰", categoryId: "work", date: dayOf(21), startTime: "10:00", endTime: "11:30", isStarred: true }),
  task({ id: "p-wed-lunch", title: "😎 희수랑 점심", categoryId: "meet", date: dayOf(21), startTime: "12:00", endTime: "13:30" }),
  task({ id: "p-wed-study", title: "스터디 발제", categoryId: "study", date: dayOf(21), startTime: "15:00", endTime: "16:30" }),
  task({ id: "p-wed-yoga", title: "요가", categoryId: "workout", date: dayOf(21), startTime: "07:30", endTime: "08:30" }),
  task({ id: "p-fri-dev", title: "홈 화면 개발 세션", categoryId: "work", date: dayOf(23), startTime: "09:30", endTime: "12:00" }),
  task({ id: "p-fri-dentist", title: "치과 검진", categoryId: "personal", date: dayOf(23), startTime: "12:30", endTime: "13:30" }),
  task({ id: "p-fri-rehearsal", title: "발표 리허설", categoryId: "study", date: dayOf(23), startTime: "14:00", endTime: "15:30", isStarred: true }),
  task({ id: "p-fri-pilates", title: "필라테스", categoryId: "workout", date: dayOf(23), startTime: "07:30", endTime: "08:30" }),
  task({ id: "p-sat-brunch", title: "브런치 약속", categoryId: "meet", date: dayOf(24), startTime: "10:30", endTime: "12:30", isStarred: true }),
  task({ id: "p-sat-show", title: "전시 보러 가기", categoryId: "personal", date: dayOf(24), startTime: "14:00", endTime: "16:00" }),
  task({ id: "p-sun-read", title: "카페에서 책 읽기", categoryId: "routine", date: dayOf(25), startTime: "10:00", endTime: "11:30" }),
  task({ id: "p-sun-hike", title: "북한산 등산", categoryId: "workout", date: dayOf(25), startTime: "13:00", endTime: "15:30", isStarred: true }),
  // 저녁 6시 이후 (퇴근 뒤 일정도 꽉 차 보이게)
  task({ id: "p-mon-dinner", title: "가족 저녁 식사", categoryId: "meet", date: dayOf(19), startTime: "18:30", endTime: "20:00" }),
  task({ id: "p-mon-diary", title: "하루 회고 쓰기", categoryId: "routine", date: dayOf(19), startTime: "22:00", endTime: "22:30" }),
  task({ id: "p-tue-gym", title: "헬스", categoryId: "workout", date: dayOf(20), startTime: "19:00", endTime: "20:30", isStarred: true }),
  task({ id: "p-tue-side", title: "사이드 프로젝트", categoryId: "work", date: dayOf(20), startTime: "21:00", endTime: "23:00" }),
  task({ id: "p-wed-class", title: "온라인 강의 수강", categoryId: "study", date: dayOf(21), startTime: "19:30", endTime: "21:00" }),
  task({ id: "p-thu-gym", title: "헬스", categoryId: "workout", date: TODAY, startTime: "18:30", endTime: "19:30" }),
  task({ id: "p-thu-read", title: "잠들기 전 독서", categoryId: "routine", date: TODAY, startTime: "22:00", endTime: "22:30" }),
  task({ id: "p-fri-party", title: "동기 모임", categoryId: "meet", date: dayOf(23), startTime: "19:00", endTime: "22:00", isStarred: true }),
  task({ id: "p-sat-movie", title: "영화 보기", categoryId: "personal", date: dayOf(24), startTime: "18:00", endTime: "20:30" }),
  task({ id: "p-sun-plan", title: "다음 주 계획 세우기", categoryId: "work", date: dayOf(25), startTime: "20:00", endTime: "21:00", isStarred: true }),
];
/** 첫 화면 미리보기의 프로필 사진 (로그인하지 않아도 보이게) */
const PREVIEW_PROFILE = { avatarUrl: "/assets/landing/avatar.svg" };
const NO_OVERRIDE = {};
/** 첫 화면 미리보기: 시간표 맨 위 시각과 현재 시각 선 */
const PREVIEW_SCROLL_FROM = "12:00";
const PREVIEW_NOW = "17:40";
/** 사용 흐름 시연의 처음 모습: 헷갈리지 않게 시연에 쓰는 일정만 둔다 (인박스는 비어 있고, 적은 일정만 쌓인다) */
const BASE: Task[] = [CHECK_TASK, SHIFT_TASK, CARRY_TASK];

const entryTask = (entry: (typeof ENTRIES)[number]): Task => task({ id: entry.id, title: entry.text, ...parseTaskInput(entry.text) });
const patch = (tasks: Task[], id: string, change: Partial<Task>) => tasks.map((t) => (t.id === id ? { ...t, ...change } : t));

/** 장면이 끝난 모습 */
const AFTER_DUMP: Task[] = [...ENTRIES.map(entryTask).reverse(), ...BASE];
const AFTER_TODAY: Task[] = [
  ...AFTER_DUMP.filter((t) => t.id !== MOVE_ID),
  { ...entryTask(ENTRIES[0]), date: TODAY, categoryId: MOVE_CATEGORY },
];
const AFTER_BLOCK = patch(AFTER_TODAY, MOVE_ID, { startTime: BLOCK.start, endTime: BLOCK.steps[BLOCK.steps.length - 1] });
const AFTER_SHIFT = patch(AFTER_BLOCK, SHIFT_ID, { date: SHIFT.date, startTime: SHIFT.start, endTime: SHIFT.end });
const AFTER_CHECK = patch(AFTER_SHIFT, CHECK_ID, { status: "completed" });
const AFTER_PROGRESS = patch(AFTER_CHECK, CARRY_ID, { status: "in_progress" });
const AFTER_CARRY = carryOver(AFTER_PROGRESS, TOMORROW);

type Lit = { gnb: boolean; today: boolean; timetable: boolean };
const ALL: Lit = { gnb: true, today: true, timetable: true };

/**
 * 장면마다: 시작·끝 모습, 끝의 날짜, 밝게 둘 패널(나머지는 어둡게), 자막
 * (자막은 시연 중 정해진 때에 차례로 뜬다. 움직임을 줄이면 마지막 자막만 보인다)
 */
const SCENES: Array<{ start: Task[]; end: Task[]; endDay?: string; lit: Lit; says: string[] }> = [
  { start: BASE, end: BASE, lit: { gnb: true, today: false, timetable: false }, says: [] },
  { start: BASE, end: BASE, lit: { gnb: true, today: false, timetable: false }, says: ["까먹기 전에 다 적어 두자"] },
  { start: BASE, end: AFTER_DUMP, lit: { gnb: true, today: false, timetable: false }, says: [] },
  { start: AFTER_DUMP, end: AFTER_TODAY, lit: { gnb: true, today: true, timetable: false }, says: ["회의 자료 준비는 오늘 하자"] },
  { start: AFTER_TODAY, end: AFTER_TODAY, lit: ALL, says: ["오늘 할 일 완성!"] },
  { start: AFTER_TODAY, end: AFTER_BLOCK, lit: { gnb: false, today: true, timetable: true }, says: ["오후 2시 비네, 그때 하자", "한 시간으론 모자라겠는데?", "됐다! 1시간 반 동안 하자"] },
  { start: AFTER_BLOCK, end: AFTER_SHIFT, lit: { gnb: false, today: true, timetable: true }, says: ["이건 내일 오후 1시에 하자"] },
  { start: AFTER_SHIFT, end: AFTER_CHECK, lit: { gnb: false, today: true, timetable: true }, says: ["시안 정리, 시작!", "끝! 하나 지웠다"] },
  { start: AFTER_CHECK, end: AFTER_CARRY, endDay: TOMORROW, lit: { gnb: false, today: true, timetable: false }, says: ["발표 준비는 내일 마저 하자", "어제 하던 거, 그대로 있네"] },
];

/** 새 일정을 잠깐 강조하는 시간 (홈과 같다). 목록 위로 옮겨 가서 보여 줄 때는 조금 더 길게 */
const FOCUS_DURATION = 600;
const REVEAL_DURATION = 600;
/** 카메라가 옮겨 가는 시간 (landing.css .landing-stage transition과 같다) */
const CAMERA_MS = 1300;
/** 입력창에서 목록 위로 올라갈 때는 빠르게 (슉) */
const CAMERA_FAST_MS = 800;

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

type Ghost = { type: "inbox" | "today" | "timeblock"; task: Task; width: number; height?: number; grabX: number; grabY: number };
/** left: 창 가운데 대신 왼쪽 끝에 맞춘다 (GNB부터 보여 줄 때 창 왼쪽에 무대 바깥 틈이 보이지 않게) */
/** left: 왼쪽 끝을 창 왼쪽에 맞춘다. fitWidth: 너비를 창에 꽉 맞춘다 (오른쪽 틈 없이) */
type Box = { x: number; y: number; w: number; h: number; left?: boolean; fitWidth?: boolean };
type Say = { text: string; key: number };

/** 상자들을 모두 담는 상자 (pad만큼 넓혀서) */
const union = (pad: number, ...boxes: Box[]): Box => {
  const x = Math.min(...boxes.map((b) => b.x)) - pad;
  const y = Math.min(...boxes.map((b) => b.y)) - pad;
  const right = Math.max(...boxes.map((b) => b.x + b.w)) + pad;
  const bottom = Math.max(...boxes.map((b) => b.y + b.h)) + pad;
  return { x, y, w: right - x, h: bottom - y };
};

export function LandingDemo({
  scene,
  replay = 0,
  onDone,
  tab = "inbox",
  hold = false,
  bleed = false,
  paused = false,
  startAt = 0,
  clockRef,
}: {
  scene: LandingDemoScene;
  /** GNB에 펼쳐 둘 탭. 첫 화면의 홈 미리보기는 컨트롤 탭(미니 캘린더·현황·필터)을 보여 준다. 시연은 인박스 탭 */
  tab?: "inbox" | "control";
  /** 값이 바뀌면 같은 장면을 처음부터 다시 시연한다 */
  replay?: number;
  /** 장면의 시연이 끝났을 때 */
  onDone?: (scene: LandingDemoScene) => void;
  /** true면 장면의 처음 모습에서 멈춰 둔다. false가 되면 그 처음부터 시연한다 */
  hold?: boolean;
  /** 무대 둘레 여백을 잘라 패널이 창 끝까지 닿게 한다 (창 모서리에 틈이 남지 않게). 사용 흐름 화면 창 */
  bleed?: boolean;
  /** true면 시연을 지금 모습 그대로 멈춘다. false가 되면 이어서 한다 */
  paused?: boolean;
  /** 장면을 이 시각(ms)부터 보여 준다. 그 앞은 빠르게 건너뛴다 (재생 막대로 옮길 때) */
  startAt?: number;
  /** 지금 장면에서 몇 ms째인지 읽는 시계 (재생 막대용). 멈추면 시계도 멈춘다 */
  clockRef?: MutableRefObject<(() => number) | null>;
}) {
  // 멈춤은 장면을 다시 시작하지 않고 남은 기다림만 멈췄다가 잇는다
  const pausedRef = useRef(paused);
  const control = useRef<{ pause: () => void; resume: () => void } | null>(null);
  useEffect(() => {
    pausedRef.current = paused;
    if (paused) control.current?.pause();
    else control.current?.resume();
  }, [paused]);
  const windowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  const [tasks, setTasks] = useState<Task[]>(scene < 0 ? PREVIEW : BASE);
  const [day, setDay] = useState(TODAY);
  const [focusedIds, setFocusedIds] = useState<string[]>([]);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [guide, setGuide] = useState<Box | null>(null);
  // 투데이 그룹에 끌어다 놓을 자리 (실제 화면처럼 회색 칸 Today Row Empty가 펼쳐진다). 그룹 안에 붙인 칸에 그린다
  const [slotHost, setSlotHost] = useState<HTMLElement | null>(null);
  // 장면 사이에 잠깐 띄우는 검은 화면 (예: "다음 날")
  // 사라지는 동안에도 글이 남아 있게 글과 보이기를 따로 둔다
  const [interlude, setInterlude] = useState<{ text: string; show: boolean }>({ text: "", show: false });
  const [camera, setCamera] = useState<Box | null>(null);
  const [say, setSay] = useState<Say | null>(null);
  // 투데이 패널에 빛이 한 번 지나간다 ("오늘 할 일" 패널이 여기라는 표시)
  const [shine, setShine] = useState(false);
  // 일정을 옮겨 놓은 뒤에는 어둡게 했던 둘레를 풀어 화면 전체를 밝게 한다
  const [undim, setUndim] = useState(false);
  // 창 크기에 맞춘 배율. 재기 전에는 무대를 숨겨 둔다
  const [fit, setFit] = useState<{
    scale: number;
    winW: number;
    winH: number;
    stageW: number;
    stageH: number;
    pad: number;
  } | null>(null);

  useLayoutEffect(() => {
    const win = windowRef.current;
    const stage = stageRef.current;
    if (!win || !stage) return;
    const measure = () => {
      if (!win.clientWidth || !win.clientHeight) return;
      setFit({
        scale: Math.max(win.clientWidth / stage.offsetWidth, win.clientHeight / stage.offsetHeight),
        winW: win.clientWidth,
        winH: win.clientHeight,
        stageW: stage.offsetWidth,
        stageH: stage.offsetHeight,
        pad: parseFloat(getComputedStyle(stage).paddingLeft) || 0,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(win);
    return () => observer.disconnect();
  }, []);

  // 첫 화면 미리보기의 시간표는 오후부터 보여 준다 (아래는 옅어져 가려지므로, 저녁 6시 이후 일정까지 보이게).
  // 시간표가 처음 그릴 때 정하는 스크롤(아침, 자식 useEffect)보다 뒤에 맞춘다. 끝까지 내려도 12시가 맨 위라 그보다 늦으면 끝에서 멈춘다
  useEffect(() => {
    if (scene >= 0) return;
    const scroller = stageRef.current?.querySelector<HTMLElement>('[data-demo="timetable"] .overflow-y-auto');
    if (!scroller) return;
    const hour = parseFloat(getComputedStyle(scroller).getPropertyValue("--layout-hour-height"));
    if (hour) scroller.scrollTop = ((toMinutes(PREVIEW_SCROLL_FROM) - gridRange().start) / 60) * hour;
  }, [scene]);

  // 새 일정을 잠깐 강조한다 (실제 홈의 Task Input과 같다)
  const focusTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = focusTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);
  const flash = useCallback((ids: string[], ms: number) => {
    setFocusedIds((prev) => [...prev, ...ids]);
    const timer = setTimeout(() => {
      focusTimers.current.delete(timer);
      setFocusedIds((prev) => prev.filter((x) => !ids.includes(x)));
    }, ms);
    focusTimers.current.add(timer);
  }, []);
  // Task Input에서 Enter: 실제 홈처럼 인박스 맨 위에 넣는다. id는 장면의 끝 모습과 같게 맞춘다
  // 1번 장면에서는 Enter를 눌러도 아직 넣지 않는다. 화면이 목록 위로 올라간 뒤(2번 장면) 넣어서 들어오는 모습을 보여 준다
  const holdAdds = useRef(false);
  const addTask = useCallback(
    (draft: TaskDraft) => {
      if (holdAdds.current) return;
      const entry = ENTRIES.find((e) => parseTaskInput(e.text)?.title === draft.title);
      const id = entry?.id ?? `demo-${draft.title}`;
      setTasks((prev) => (prev.some((t) => t.id === id) ? prev : [task({ id, ...draft }), ...prev]));
      flash([id], FOCUS_DURATION);
    },
    [flash],
  );

  // 장면이 바뀌면 그 장면의 처음 모습으로 돌리고 시연을 시작한다
  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;

    const def = scene < 0 ? null : SCENES[scene];
    holdAdds.current = scene === 1;
    setTasks(def ? def.start : PREVIEW);
    setDay(TODAY);
    setGhost(null);
    setGuide(null);
    setFocusedIds([]);
    setSay(null);
    setShine(false);
    setUndim(false);
    setSlotHost(null);
    setInterlude((prev) => ({ ...prev, show: false }));
    cursor.dataset.visible = "false";
    cursor.dataset.down = "false";
    const input = stage.querySelector<HTMLTextAreaElement>("textarea");
    if (input?.value) setInputValue(input, "");
    if (!def) {
      setCamera(null);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 장면이 바뀌거나 화면을 떠나면 남은 동작을 모두 버린다 (기다리던 약속은 끝나지 않고 사라진다)
    let cancelled = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const restore: Array<() => void> = [];
    // 시계: 장면에서 몇 ms째인지. startAt 앞은 빠르게 건너뛰고(skipping), 멈추면 남은 기다림과 시계를 같이 멈춘다
    const skip = hold ? 0 : startAt;
    let skipping = skip > 0;
    let spent = 0;
    let clockBase = 0;
    let clockSince = performance.now();
    let frozenAt: number | null = null;
    type Pending = { resolve: () => void; left: number; started: number; timer?: ReturnType<typeof setTimeout> };
    const pending = new Set<Pending>();
    const run = (p: Pending) => {
      p.started = performance.now();
      p.timer = setTimeout(() => {
        pending.delete(p);
        if (!cancelled) p.resolve();
      }, p.left);
    };
    const endSkip = () => {
      skipping = false;
      clockBase = skip;
      clockSince = performance.now();
      stage.style.transitionDuration = scene === 2 ? `${CAMERA_FAST_MS}ms, 400ms` : "";
      if (pausedRef.current) frozenAt = clockSince;
    };
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        if (skipping && spent + ms <= skip) {
          spent += ms;
          // 건너뛰는 동안은 그리기만 기다린다 (짧은 기다림은 바로)
          const timer = setTimeout(() => {
            timers.delete(timer);
            if (!cancelled) resolve();
          }, ms < 40 ? 0 : 16);
          timers.add(timer);
          return;
        }
        let left = ms;
        if (skipping) {
          left -= skip - spent;
          spent = skip;
          endSkip();
        }
        const p: Pending = { resolve, left, started: 0 };
        pending.add(p);
        if (frozenAt === null) run(p);
      });
    control.current = {
      pause: () => {
        if (frozenAt !== null || skipping) return;
        frozenAt = performance.now();
        pending.forEach((p) => {
          clearTimeout(p.timer);
          p.left = Math.max(0, p.left - (frozenAt! - p.started));
        });
      },
      resume: () => {
        if (frozenAt === null) return;
        const now = performance.now();
        clockBase += frozenAt - clockSince;
        clockSince = now;
        frozenAt = null;
        pending.forEach(run);
      },
    };
    if (clockRef) clockRef.current = hold ? () => 0 : () => (skipping ? spent : clockBase + ((frozenAt ?? performance.now()) - clockSince));
    if (pausedRef.current && !skipping) frozenAt = clockSince;

    // 화면 좌표 → 무대 좌표 (무대는 줄이고 옮긴 채로 그려진다)
    const box = (el: Element): Box => {
      const origin = stage.getBoundingClientRect();
      const k = origin.width / stage.offsetWidth;
      const rect = el.getBoundingClientRect();
      return { x: (rect.left - origin.left) / k, y: (rect.top - origin.top) / k, w: rect.width / k, h: rect.height / k };
    };
    const panel = (name: "gnb" | "today" | "timetable") => box(stage.querySelector(`[data-demo="${name}"]`)!);
    const byText = (selector: string, text: string) =>
      Array.from(stage.querySelectorAll<HTMLElement>(selector)).find((el) => el.textContent?.includes(text));
    const todayRow = (title: string) => byText('[data-demo="today"] section section > div', title);
    const categoryGroup = (categoryId: string) =>
      stage.querySelector(`[data-demo="today"] button[aria-label^="${CATEGORIES.find((c) => c.id === categoryId)?.name}에"]`)?.closest("section");
    const timeBlock = (title: string) => byText('[data-demo="timetable"] .cursor-grab', title);
    // 시간표의 한 칸 (열 = 날짜, 시작·끝 시각)
    const slotOf = (date: string, start: string, end: string): Box | null => {
      const columns = stage.querySelector('[data-demo="timetable"] .overflow-y-auto .grid');
      const col = weekDates(WEEK_START).indexOf(date);
      if (!columns || col < 0) return null;
      const grid = box(columns);
      const range = gridRange();
      const hour = grid.h / range.rows;
      return {
        x: grid.x + (grid.w / 7) * col,
        y: grid.y + ((toMinutes(start) - range.start) / 60) * hour,
        w: grid.w / 7,
        h: ((toMinutes(end) - toMinutes(start)) / 60) * hour,
      };
    };

    // 장면마다 크게 보여 줄 곳. null이면 화면 전체. 무대 높이 전체를 담는 곳은 넓은 화면에서 화면 전체가 된다
    const cameraFor = (index: number): Box | null => {
      const gnb = panel("gnb");
      const today = panel("today");
      switch (index) {
        case 0:
          // 전체 화면 (좁은 화면에서는 밝게 둔 인박스를 가운데에)
          return { x: gnb.x, y: 0, w: gnb.w, h: stage.offsetHeight };
        case 4:
          // 전체 화면 (좁은 화면에서는 밝게 둔 투데이를 가운데에)
          return { x: today.x, y: 0, w: today.w, h: stage.offsetHeight };
        case 1: {
          // 입력창 확대: 오른쪽에 투데이가 잘린 채로 조금 보인다
          const field = stage.querySelector("textarea");
          if (!field) return null;
          const f = box(field);
          return { x: gnb.x, y: f.y - 300, w: gnb.w + 320, h: f.h + 320, left: true };
        }
        case 2:
        case 3: {
          // 목록 위로 올라온 뒤(2)와 인박스 → 투데이(3)는 같은 자리: 1단계에서 2단계로 넘어갈 때 화면이 옮겨 가거나 확대·축소되지 않는다.
          // 인박스 목록 맨 위부터, 인박스 ~ 투데이 오른쪽 끝까지 창 너비에 꽉 맞춘다 (오른쪽에 틈이 없게)
          const list = stage.querySelector('[data-demo="gnb"] ul');
          if (!list) return null;
          const l = box(list);
          return { x: gnb.x, y: l.y - 120, w: today.x + today.w - gnb.x, h: 380, left: true, fitWidth: true };
        }
        case 5: {
          // GNB 없이 투데이 ~ 시간표만: 투데이 왼쪽 끝을 창 왼쪽에 맞추고, 옮길 행부터 늘어난 블록까지 들어오게 크게
          const row = todayRow(ENTRIES[0].text);
          const slot = slotOf(TODAY, BLOCK.start, BLOCK.steps[BLOCK.steps.length - 1]);
          if (!row || !slot) return null;
          const r = box(row);
          const top = r.y - 40;
          return { x: today.x, y: top, w: slot.x + slot.w * 1.6 - today.x, h: slot.y + slot.h + 40 - top, left: true };
        }
        case 6: {
          // 오늘·내일 두 열을 요일 머리(Day Label)부터 옮겨 놓을 시각까지
          const from = slotOf(TODAY, "11:00", "11:00");
          const to = slotOf(TOMORROW, "14:30", "14:30");
          if (!from || !to) return null;
          const top = panel("timetable").y + 60;
          const left = from.x - from.w * 0.6;
          return { x: left, y: top, w: to.x + to.w * 1.6 - left, h: to.y + 40 - top };
        }
        case 7: {
          const row = todayRow("서비스 홈 화면 시안 정리");
          const block = timeBlock("서비스 홈 화면 시안 정리");
          if (!row || !block) return null;
          return union(48, box(row), box(block));
        }
        case 8: {
          // 투데이 머리(날짜가 바뀌는 것)부터 이월된 일정이 있는 그룹까지
          const group = categoryGroup("study");
          if (!group) return null;
          const g = box(group);
          return { x: today.x - 12, y: today.y, w: today.w + 160, h: g.y + g.h + 40 - today.y };
        }
        default:
          return null;
      }
    };

    // 자막: says의 index번째를 띄운다
    let sayCount = 0;
    const speak = (index: number) => setSay({ text: def.says[index], key: ++sayCount });

    // 커서
    const glide = (x: number, y: number, base: number) => {
      // 보기 편하게 커서는 조금 천천히 (짧은 따라가기는 그대로)
      const ms = base >= 300 ? Math.round(base * 1.25) : base;
      cursor.style.transitionDuration = skipping ? "0ms, 0ms" : `${ms}ms, 200ms`;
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
    // 행·블록을 집는다: 커서에 Task Item Pressed가 붙고, 원래 자리는 흐려진다 (타임블록은 52%, PRD 5장)
    const grab = async (el: HTMLElement, type: Ghost["type"], item: Task, at: number) => {
      const b = box(el);
      const grabX = b.w * at;
      const grabY = type === "timeblock" ? Math.min(b.h / 2, 24) : b.h / 2;
      await glide(b.x + grabX, b.y + grabY, 650);
      await press();
      setGhost({ type, task: item, width: b.w, height: type === "timeblock" ? b.h : undefined, grabX, grabY });
      el.style.transition = "opacity 200ms ease-out";
      el.style.opacity = type === "timeblock" ? "0.52" : "0.32";
      restore.push(() => {
        el.style.transition = "";
        el.style.opacity = "";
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
    // 인박스 맨 위에 새로 넣은 행이 위에서 미끄러져 들어온다.
    // 행이 그려지는 그 순간(첫 프레임 전)에 표시를 붙여야 제자리에 한 번 보였다가 움직이는 끊김이 없다
    const entering = new Set<string>();
    const gnbPanel = stage.querySelector('[data-demo="gnb"]');
    const enterObserver = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          const rows = node.tagName === "LI" ? [node] : Array.from(node.querySelectorAll("li"));
          for (const row of rows) {
            const title = [...entering].find((t) => row.textContent?.includes(t));
            if (!title) continue;
            entering.delete(title);
            row.setAttribute("data-landing-enter", "true");
            restore.push(() => row.removeAttribute("data-landing-enter"));
          }
        });
      }
    });
    if (gnbPanel) enterObserver.observe(gnbPanel, { childList: true, subtree: true });
    const expectEntry = (title: string) => entering.add(title);
    // 첫 건은 천천히 보여 주고, 이어서 적는 건은 조금 빠르게 친다
    const typeEntry = async (field: HTMLTextAreaElement, text: string, fast = false) => {
      let i = 0;
      for (const frame of typingFrames(text)) {
        setInputValue(field, frame);
        await wait(fast ? 10 + (i++ % 3) * 3 : 46 + (i++ % 4) * 10);
      }
      await wait(fast ? 100 : 700);
      field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    };

    const scripts: Array<() => Promise<void>> = [
      // 0 전체 화면: 인박스만 밝게
      async () => {
        await wait(600);
      },
      // 1 입력창 확대: 한 건을 적고 Enter
      async () => {
        const field = stage.querySelector<HTMLTextAreaElement>("textarea");
        if (!field) return;
        const target = box(field);
        await appear(target.x + 150, target.y - 90);
        await glide(target.x + 60, target.y + target.h / 2, 380);
        await click();
        // 글을 치는 동안에는 커서를 숨긴다 (글을 가리지 않게). 숨기는 동안 바로 치기 시작한다
        void leave();
        speak(0);
        // 자막을 읽을 틈을 두고 친다
        await wait(500);
        await typeEntry(field, ENTRIES[0].text);
      },
      // 2 목록 위로 올라온 뒤: 방금 적은 일정이 맨 위로 들어온다. 네 건을 빠르게 더 적으면 그 위로 차례로 들어온다
      async () => {
        const first = entryTask(ENTRIES[0]);
        expectEntry(first.title);
        setTasks((prev) => (prev.some((t) => t.id === first.id) ? prev : [first, ...prev]));
        flash([first.id], REVEAL_DURATION);
        await wait(REVEAL_DURATION);
        const field = stage.querySelector<HTMLTextAreaElement>("textarea");
        if (!field) return;
        for (const entry of ENTRIES.slice(1)) {
          expectEntry(entryTask(entry).title);
          await typeEntry(field, entry.text, true);
          await wait(200);
        }
        await wait(500);
      },
      // 3 인박스 → 투데이
      async () => {
        const moving = AFTER_DUMP.find((t) => t.id === MOVE_ID);
        const row = byText('[data-demo="gnb"] ul > li', moving?.title ?? "");
        const group = categoryGroup(MOVE_CATEGORY);
        if (!moving || !row || !group) return;
        const from = box(row);
        await appear(from.x + from.w * 0.7, from.y + 110);
        speak(0);
        await grab(row, "inbox", moving, 0.3);
        // 투데이에 들어서면 그룹 끝에 놓을 자리(회색 칸)가 펼쳐지고, 그 자리로 간다
        const to = box(group);
        await glide(panel("today").x + 40, to.y + to.h - 6, 700);
        const host = document.createElement("div");
        host.className = "grid animate-inbox-filter motion-reduce:animate-none";
        group.appendChild(host);
        setSlotHost(host);
        restore.push(() => {
          setSlotHost(null);
          host.remove();
        });
        await wait(80);
        const spot = box(host);
        await glide(spot.x + spot.w * 0.42, spot.y + spot.h / 2, 520);
        await wait(260);
        await drop(AFTER_TODAY);
        setUndim(true);
        await wait(500);
        await leave();
      },
      // 4 전체 화면으로 돌아와 투데이에 하얀 빛이 한 번 지나간다 (둘레는 밝은 채로)
      async () => {
        setShine(true);
        speak(0);
        await wait(2600);
      },
      // 5 투데이 → 시간표, 길이 조절
      async () => {
        const moving = AFTER_TODAY.find((t) => t.id === MOVE_ID);
        const row = todayRow(moving?.title ?? "");
        const slot = slotOf(TODAY, BLOCK.start, BLOCK.first);
        if (!moving || !row || !slot) return;
        const hour = slot.h;
        const from = box(row);
        await appear(from.x + from.w * 0.6, from.y + 90);
        speak(0);
        await grab(row, "today", moving, 0.28);
        // 시간표 위로 들어서면 놓일 자리가 보인다
        await glide(slot.x - 90, slot.y + 60, 620);
        setGuide(slot);
        await glide(slot.x + slot.w * 0.3, slot.y + 3, 480);
        await wait(260);
        await drop(patch(AFTER_TODAY, MOVE_ID, { startTime: BLOCK.start, endTime: BLOCK.first }));
        await wait(300);
        speak(1);
        await wait(700);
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
        speak(2);
        await wait(1400);
        await leave();
      },
      // 6 타임블록을 다음 날로 (길이 그대로)
      async () => {
        const moving = AFTER_BLOCK.find((t) => t.id === SHIFT_ID);
        const block = timeBlock(moving?.title ?? "");
        const slot = slotOf(SHIFT.date, SHIFT.start, SHIFT.end);
        if (!moving || !block || !slot) return;
        const from = box(block);
        await appear(from.x + from.w * 0.5, from.y + 120);
        speak(0);
        await wait(500);
        await grab(block, "timeblock", moving, 0.5);
        await glide(slot.x + slot.w * 0.5, slot.y + 30, 700);
        setGuide(slot);
        await glide(slot.x + slot.w * 0.5, slot.y + Math.min(slot.h / 2, 24), 360);
        await wait(260);
        await drop(AFTER_SHIFT);
        await wait(500);
        await leave();
      },
      // 7 체크: 미완료 → 진행중 → 완료
      async () => {
        const checkbox = todayRow("서비스 홈 화면 시안 정리")?.querySelector('button[aria-label="상태 바꾸기"]');
        if (!checkbox) return;
        const b = box(checkbox);
        await appear(b.x + 160, b.y + 110);
        await glide(b.x + b.w / 2, b.y + b.h / 2, 700);
        await click();
        setTasks((prev) => patch(prev, CHECK_ID, { status: "in_progress" }));
        speak(0);
        await wait(1100);
        await click();
        setTasks(AFTER_CHECK);
        speak(1);
        await wait(900);
        await leave();
      },
      // 8 진행중으로 두면 다음 날 목록으로 따라온다
      async () => {
        const checkbox = todayRow("인터랙션 과제 발표 준비")?.querySelector('button[aria-label="상태 바꾸기"]');
        if (!checkbox) return;
        const b = box(checkbox);
        await appear(b.x + 160, b.y + 110);
        await glide(b.x + b.w / 2, b.y + b.h / 2, 700);
        await click();
        setTasks(AFTER_PROGRESS);
        speak(0);
        await wait(1100);
        await leave();
        // 다음 날: 검은 화면에 "다음 날"을 잠깐 띄우는 동안 날짜를 넘긴다.
        // 진행중인 일정이 시간이 비워진 채 오늘 목록(완료 바로 위)으로 옮겨 온다
        setSay(null);
        setInterlude({ text: "다음 날", show: true });
        await wait(600);
        setDay(TOMORROW);
        setTasks(AFTER_CARRY);
        await wait(80);
        stage.style.transitionDuration = "0ms, 0ms";
        setCamera(cameraFor(8));
        await wait(1000);
        stage.style.transitionDuration = "";
        setInterlude((prev) => ({ ...prev, show: false }));
        await wait(500);
        const carried = todayRow("인터랙션 과제 발표 준비");
        carried?.setAttribute("data-landing-new", "true");
        restore.push(() => carried?.removeAttribute("data-landing-new"));
        await wait(500);
        speak(1);
        await wait(1800);
      },
    ];

    // 목록이 들어오는 움직임 같은 짧은 애니메이션이 끝난 뒤에 잰다.
    // 움직이는 중에 재면 카메라 자리가 어긋나, 재생을 시작할 때 화면이 한 번 더 옮겨 간다
    const settled = async () => {
      if (skipping) return;
      const moving = stage
        .getAnimations({ subtree: true })
        .filter(
          (a) =>
            // 화면 이동(전환)이 아니라 들어오는 애니메이션만
            typeof CSSAnimation !== "undefined" &&
            a instanceof CSSAnimation &&
            a.effect?.getTiming().iterations !== Infinity &&
            a.playState === "running",
        );
      if (!moving.length) return;
      await Promise.race([
        Promise.all(moving.map((a) => a.finished.catch(() => undefined))),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    };

    void (async () => {
      // 처음 모습이 그려진 뒤 카메라를 옮기고, 다 옮겨 가면 시작한다
      await wait(60);
      await settled();
      if (cancelled) return;
      if (reduced) {
        setTasks(def.end);
        if (def.endDay) setDay(def.endDay);
        await wait(60);
        setCamera(cameraFor(scene));
        if (def.says.length) speak(def.says.length - 1);
        onDoneRef.current?.(scene);
        return;
      }
      // 멈춰 둘 때는 카메라만 그 장면 자리에 두고 시연은 시작하지 않는다
      if (hold) {
        setCamera(cameraFor(scene));
        return;
      }
      // 0은 처음 모습과 같은 전체 화면이라 카메라를 기다리지 않는다 (인박스가 빨리 켜지게). 2는 입력창에서 목록으로 빠르게 올라간다
      const cameraMs = scene === 0 ? 0 : scene === 2 ? CAMERA_FAST_MS : CAMERA_MS;
      stage.style.transitionDuration = skipping ? "0ms, 0ms" : scene === 2 ? `${CAMERA_FAST_MS}ms, 400ms` : "";
      setCamera(cameraFor(scene));
      await wait(cameraMs);
      await scripts[scene]();
      // 찾지 못한 요소가 있어 시연을 건너뛰었어도 끝 모습은 맞춘다
      if (cancelled) return;
      setTasks(def.end);
      if (def.endDay) setDay(def.endDay);
      onDoneRef.current?.(scene);
    })();

    return () => {
      cancelled = true;
      enterObserver.disconnect();
      control.current = null;
      timers.forEach(clearTimeout);
      pending.forEach((p) => clearTimeout(p.timer));
      restore.forEach((fn) => fn());
    };
    // clockRef는 바뀌지 않는 ref라 넣지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, replay, flash, hold, startAt]);

  const inbox = tasks.filter((t) => !t.date);
  const scheduled = tasks.filter((t) => t.date);
  const lit = scene < 0 || undim ? ALL : SCENES[scene].lit;
  const colorOf = (id?: string) => {
    const category = CATEGORIES.find((c) => c.id === id);
    return category && `var(--${category.color})`;
  };

  // 카메라: 보여 줄 곳이 창에 다 들어오는 배율(창을 꽉 채우는 배율보다 작지 않게)로 키우고 가운데에 둔다.
  // 무대 밖이 보이지 않게 끝에서는 멈춘다
  let transform = "none";
  // 무대 배율. 창의 둥근 모서리를 안쪽 패널 모서리와 맞출 때 쓴다 (landing.css --landing-stage-scale)
  let stageScale = 1;
  if (fit) {
    // bleed면 무대 둘레 여백(패널 사이 간격과 같은 값)을 창 밖으로 잘라 보이는 범위에서 뺀다
    const pad = bleed ? fit.pad : 0;
    const innerW = fit.stageW - pad * 2;
    const innerH = fit.stageH - pad * 2;
    const base = Math.max(fit.winW / innerW, fit.winH / innerH);
    const cam = camera ?? { x: pad, y: pad, w: innerW, h: innerH };
    const s = Math.max(base, cam.fitWidth ? fit.winW / cam.w : Math.min(fit.winW / cam.w, fit.winH / cam.h));
    const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
    const tx = clamp(
      cam.left ? -cam.x * s : fit.winW / 2 - (cam.x + cam.w / 2) * s,
      fit.winW - (fit.stageW - pad) * s,
      -pad * s,
    );
    // 시연 없는 미리보기는 위를 맞춘다(가운데에 맞추면 GNB 위쪽이 잘린다. 아래는 옅어지며 가려진다)
    const ty =
      !camera && scene < 0
        ? -pad * s
        : clamp(fit.winH / 2 - (cam.y + cam.h / 2) * s, fit.winH - (fit.stageH - pad) * s, -pad * s);
    transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    stageScale = s;
  }
  // 첫 화면 미리보기만 카테고리를 더 쓰고(알록달록하게), 프로필 사진을 보여 준다
  const categories = scene < 0 ? PREVIEW_CATEGORIES : CATEGORIES;
  const cursorScale = fit ? Math.min(2.4, Math.max(0.7, 0.85 / Math.max(fit.scale, camera ? (camera.fitWidth ? fit.winW / camera.w : Math.min(fit.winW / camera.w, fit.winH / camera.h)) : 0))) : 1;

  return (
    <div
      ref={windowRef}
      className="landing-window"
      aria-hidden
      inert
      data-paused={paused}
      data-bleed={bleed}
      style={{ ["--landing-stage-scale" as string]: stageScale }}
    >
      <div
        ref={stageRef}
        className="landing-stage"
        data-ready={fit !== null}
        style={{
          transform,
          // 무대가 많이 줄어도(커져도) 커서는 알아볼 수 있는 크기로
          ["--landing-cursor-scale" as string]: cursorScale,
        }}
      >
        <SettingsOverride value={scene < 0 ? PREVIEW_PROFILE : NO_OVERRIDE}>
        <DndContext id="landing-demo">
          <div className="landing-panel" data-demo="gnb" data-dim={!lit.gnb}>
            <Gnb
              inbox={inbox}
              enterTab={tab}
              focusedIds={focusedIds}
              onAddTask={addTask}
              drawerDisable
              control={{
                today: day,
                selectedDate: day,
                tasks,
                categories,
                statusFilter: ALL_STATUSES,
                categoryFilter: allCategories(categories),
              }}
            />
          </div>
          <div className="landing-panel" data-demo="today" data-dim={!lit.today} data-shine={shine}>
            <TodayPanel date={day} today={day} categories={categories} tasks={scheduled.filter((t) => t.date === day)} />
          </div>
          <div className="landing-panel" data-demo="timetable" data-fill="true" data-dim={!lit.timetable}>
            <TimeblockPanel weekStart={WEEK_START} today={day} categories={categories} tasks={scheduled} now={scene < 0 ? PREVIEW_NOW : NOW[day]} selectedDate={day} />
          </div>
        </DndContext>
        </SettingsOverride>

        {guide && <div className="landing-guide" style={{ left: guide.x, top: guide.y, width: guide.w, height: guide.h }} />}

        <div ref={cursorRef} className="landing-cursor" data-visible="false" data-down="false">
          {ghost && (
            <div className="landing-ghost" style={{ width: ghost.width, height: ghost.height, left: -ghost.grabX, top: -ghost.grabY }}>
              {ghost.type === "inbox" && (
                <TaskItem type="inbox" interaction="pressed" title={ghost.task.title} caption={ghost.task.description} favorite={ghost.task.isStarred} />
              )}
              {ghost.type === "today" && (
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
              {ghost.type === "timeblock" && (
                <TaskItem
                  type="timeblock"
                  interaction="pressed"
                  status={ghost.task.status}
                  title={ghost.task.title}
                  caption={timeRangeLabel(ghost.task.startTime ?? "", ghost.task.endTime ?? "")}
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

      {/* 놓을 자리: 투데이 그룹 끝에 붙인 칸 안에 그린다 (실제 화면의 Today Row Empty) */}
      {slotHost &&
        createPortal(
          <div className="min-h-0 overflow-clip">
            <TodayRow variant="empty" />
          </div>,
          slotHost,
        )}

      {/* 장면 사이 검은 화면 (예: "다음 날") */}
      <div className="landing-interlude" data-show={interlude.show} aria-hidden>
        {interlude.text}
      </div>

      {/* 자막: 이 장면에서 사용자가 할 법한 말 */}
      {say && (
        <p key={say.key} className="landing-say landing-subtitle">
          {say.text}
        </p>
      )}
    </div>
  );
}
