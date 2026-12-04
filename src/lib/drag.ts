import type { CollisionDetection } from "@dnd-kit/core";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Task } from "@/data/sample";
import { currentSettings } from "./settings-store";
import { durationMinutes, fromMinutes, newBlockMinutes, toMinutes } from "./schedule";
import { sortTodayTasks } from "./tasks";

/**
 * 드래그 (PRD 5장 "드래그 규칙"). 드래그는 일정의 값을 채우거나 비우는 동작이다.
 * 지금 되는 것: 인박스 안에서 순서 바꾸기, 투데이·타임블록 → 인박스, 타임블록 → 투데이(시간 비움), 인박스 → 투데이, 투데이 안에서 순서·카테고리 바꾸기, 인박스·투데이 → 타임블록, 타임블록 → 타임블록(길이 유지)
 *
 * 놓을 자리(droppable)의 data
 *   투데이 Category Group: { kind: "today", categoryId, beforeId } — categoryId ""는 기본 그룹 — beforeId는 놓을 자리 바로 아래 일정 (없으면 그룹 맨 끝)
 *   타임블록 Day Columns:  { kind: "timeblock", slot } — slot은 포인터 아래 15분 칸 (없으면 놓을 수 없음)
 */
/** from: 어디서 끌어 왔는지 (인박스 행, 투데이 행, 시간표 위 블록) */
/** month: 월 뷰(Month Grid)의 일정 (2026-12-04) */
export type DragData = { task: Task; from: "inbox" | "today" | "timeblock" | "month" };

/**
 * 드래그 id: 영역마다 따로 붙인다. 시간이 있는 투데이 일정은 투데이와 시간표 두 곳에 함께 보이므로,
 * 일정 id를 그대로 쓰면 한쪽을 잡을 때 다른 쪽도 같이 잡힌다. 일정 id는 data.task.id로 읽는다
 */
export function dragId(from: DragData["from"], taskId: string): string {
  return `${from}:${taskId}`;
}

/** 타임블록에 놓았을 때의 길이(분): 이미 시간이 있으면 그 길이 그대로, 없으면 1시간 (PRD 5장) */
export function blockLength(task: Task): number {
  return task.startTime && task.endTime ? durationMinutes(task.startTime, task.endTime) : newBlockMinutes();
}

export type TimeSlot = { date: string; start: string };

export type DropData =
  | { kind: "inbox"; beforeId: string | null }
  | { kind: "today"; categoryId: string; beforeId: string | null }
  | { kind: "timeblock"; slot: TimeSlot | null }
  /** 월 뷰(Month Grid)의 날짜 칸: 날짜만 바꾸고 시간은 그대로 (2026-12-04) */
  | { kind: "day"; date: string };

export const INBOX_DROP_ID = "inbox-list";
export const TODAY_DROP_PREFIX = "today-group:";
export const TIMEBLOCK_DROP_ID = "time-table";
export const DAY_DROP_PREFIX = "month-day:";

/**
 * 놓은 자리에 맞게 바꾼 일정 목록. 놓을 수 없는 자리면 그대로 돌려준다.
 * 목록 순서가 곧 화면 순서라(sort_order는 4단계에서 저장), 투데이 그룹은 보이는 순서대로 다시 줄 세운다.
 */
export function applyDrop(
  tasks: Task[],
  id: string,
  drop: DropData,
  todayDate: string,
  { copy = false, from }: { copy?: boolean; from?: DragData["from"] } = {},
): Task[] {
  const original = tasks.find((t) => t.id === id);
  if (!original) return tasks;
  // 복사(Alt/Option 드래그): 원래 일정은 그대로 두고, 같은 내용의 새 일정을 놓은 자리에 만든다
  if (copy) {
    const duplicate: Task = { ...original, id: crypto.randomUUID() };
    return applyDrop([...tasks, duplicate], duplicate.id, drop, todayDate, { from });
  }
  // 타임블록 → 투데이: 시간(start_time, end_time)은 그대로 두고 날짜·카테고리·자리만 아래 투데이 규칙대로 바꾼다
  // (2026-12-03 결정. 카테고리가 바뀌면 블록 색도 새 카테고리 색이 된다)
  const task: Task = original;
  const others = tasks.filter((t) => t.id !== id);

  if (drop.kind === "inbox") {
    // 인박스 안에서 순서 바꾸기: 놓을 자리(beforeId 앞)에 끼워 넣는다. 인박스 순서 = 목록에서 날짜 없는 일정의 순서
    // 투데이·타임블록 → 인박스: date, start_time, end_time 비움 (카테고리는 그대로)
    const moved: Task = { ...task, date: undefined, startTime: undefined, endTime: undefined };
    const before = drop.beforeId ? others.findIndex((t) => t.id === drop.beforeId) : -1;
    const lastInbox = others.reduce((at, t, i) => (t.date ? at : i), -1);
    const at = before >= 0 ? before : lastInbox + 1;
    return [...others.slice(0, at), moved, ...others.slice(at)];
  }

  if (drop.kind === "today") {
    // 인박스 → 투데이, 투데이 안: date = 투데이의 날짜, category_id = 놓은 그룹. 놓을 자리(beforeId 앞)에 끼워 넣는다.
    // 시간이 있던 투데이 일정은 시간을 그대로 둔다
    // categoryId ""는 기본 그룹 (카테고리 없음)
    const moved: Task = { ...task, date: todayDate, categoryId: drop.categoryId || undefined };
    const group = sortTodayTasks(
      others.filter((t) => t.date === todayDate && (t.categoryId ?? "") === drop.categoryId),
    );
    const at = drop.beforeId ? group.findIndex((t) => t.id === drop.beforeId) : -1;
    group.splice(at < 0 ? group.length : at, 0, moved);
    return [...others.filter((t) => !group.includes(t)), ...group];
  }

  if (drop.kind === "day") {
    // 월 뷰 날짜 칸: date만 그 날짜로. 시간·카테고리는 그대로
    const moved: Task = { ...task, date: drop.date };
    return [...others, moved];
  }

  if (!drop.slot) return tasks;
  // 인박스·투데이 → 타임블록: date = 놓은 열의 날짜, start_time = 놓은 위치(15분 단위), end_time = 시작 + 1시간
  //   (투데이 일정에 이미 시간이 있으면 그 길이를 유지한다)
  // 타임블록 → 타임블록: date, start_time, end_time 이동 (길이는 유지)
  const { date, start } = drop.slot;
  const moved: Task = { ...task, date, startTime: start, endTime: fromMinutes(toMinutes(start) + blockLength(task)) };
  return task.startTime ? tasks.map((t) => (t.id === id ? moved : t)) : [...others, moved];
}

/** 겹치는 시간에 놓으려 할 때 알리는 문구 (2026-12-04) */
export const TIME_CONFLICT_MESSAGE = "이미 진행 중이거나 진행 예정인 일정이 있습니다.";

/**
 * 타임블록 시간 겹침 (2026-12-04 결정): 놓은 뒤 새로 시간이 정해지거나 바뀐 일정이, 같은 날 다른 일정(완료 제외)과
 * 시간이 겹치면 true. 겹치면 놓기를 취소한다. 원래부터 겹쳐 있던 일정끼리는 따지지 않는다.
 */
export function hasTimeConflict(prev: Task[], next: Task[]): boolean {
  const before = new Map(prev.map((t) => [t.id, t]));
  const span = (t: Task) => {
    const start = toMinutes(t.startTime!);
    return [start, start + durationMinutes(t.startTime!, t.endTime!)] as const;
  };
  const timed = next.filter((t) => t.date && t.startTime && t.endTime);
  const changed = timed.filter((t) => {
    const old = before.get(t.id);
    return !old || old.date !== t.date || old.startTime !== t.startTime || old.endTime !== t.endTime;
  });
  return changed.some((moved) => {
    const [s, e] = span(moved);
    return timed.some((other) => {
      // 완료한 일정끼리도 겹치지 않는다 (2026-12-04: 완료 제외 규칙을 없앴다)
      if (other.id === moved.id || other.date !== moved.date) return false;
      const [os, oe] = span(other);
      return s < oe && os < e;
    });
  });
}

/**
 * 마지막 포인터 위치 (화면 좌표). 드래그 중 놓을 자리를 계산할 때 쓴다.
 * dnd-kit의 delta는 스크롤 보정이 섞여 실제 포인터와 어긋나서 직접 기록한다.
 */
export function usePointerPosition() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const track = (event: PointerEvent) => (pointer.current = { x: event.clientX, y: event.clientY });
    document.addEventListener("pointermove", track, { passive: true });
    return () => document.removeEventListener("pointermove", track);
  }, []);
  return pointer;
}

/** 마지막 포인터 위치 (화면 좌표). 드래그 중 어느 자리 위에 있는지 판단할 때 쓴다 */
const lastPointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (event) => {
      lastPointer.x = event.clientX;
      lastPointer.y = event.clientY;
    },
    { capture: true, passive: true },
  );
}

/**
 * 놓을 자리 판단 (DndContext collisionDetection).
 * 실제 커서 위치가 들어 있는 놓을 자리를 지금 화면 위치로 잰다. 여러 개면 가장 작은(안쪽) 자리.
 * dnd-kit 기본(pointerWithin)은 스스로 계산한 포인터와 미리 잰 위치를 써서, 스크롤되는 인박스 목록 안에서
 * 커서가 목록 위에 있는데도 "아무 데도 아님"으로 판단하는 일이 있었다.
 */
export const pointerInside: CollisionDetection = ({ droppableContainers }) => {
  const { x, y } = lastPointer;
  return droppableContainers
    .flatMap((container) => {
      const rect = container.node.current?.getBoundingClientRect();
      if (!rect || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return [];
      return [{ id: container.id, data: { droppableContainer: container, value: rect.width * rect.height } }];
    })
    .sort((a, b) => a.data.value - b.data.value);
};

/**
 * 복사 드래그 (2026-12-02 결정): 투두리스트·타임블록 일정을 Windows Alt / Mac Option을 누른 채 끌어 놓으면,
 * 옮기지 않고 복사한다. 예) 같은 일을 시간표 여러 칸에 놓기.
 * 끌기 시작할 때나 놓는 순간 키를 누르고 있으면 복사다 (드래그 시작 때 누른 것은 드래그가 끝날 때까지 기억한다)
 */
let copyHeld = false;
let copyAtStart = false;
const copyListeners = new Set<() => void>();
const notifyCopy = () => copyListeners.forEach((listener) => listener());
function setCopyHeld(next: boolean) {
  if (next === copyHeld) return;
  copyHeld = next;
  notifyCopy();
}
/** 드래그를 시작할 때 부른다: 그때 키를 누르고 있었는지 기억한다 */
export function startCopyDrag() {
  copyAtStart = copyHeld;
  notifyCopy();
}
/** 드래그가 끝나면 부른다 */
export function endCopyDrag() {
  copyAtStart = false;
  notifyCopy();
}
if (typeof window !== "undefined") {
  const track = (event: KeyboardEvent | PointerEvent) => setCopyHeld(event.altKey);
  window.addEventListener("keydown", track, { capture: true });
  window.addEventListener("keyup", track, { capture: true });
  window.addEventListener("pointermove", track, { capture: true, passive: true });
  window.addEventListener("pointerdown", track, { capture: true, passive: true });
  window.addEventListener("blur", () => setCopyHeld(false));
}
/** 설정 > 일정 > Option(Alt) 드래그로 복사를 끄면 키를 눌러도 복사하지 않는다 */
export function isCopyHeld(): boolean {
  return currentSettings().copyDrag && (copyHeld || copyAtStart);
}
/** Alt/Option을 누르고 있는지 (바뀌면 다시 그린다) */
export function useCopyHeld(): boolean {
  return useSyncExternalStore(
    (listener) => {
      copyListeners.add(listener);
      return () => copyListeners.delete(listener);
    },
    () => currentSettings().copyDrag && (copyHeld || copyAtStart),
    () => false,
  );
}
