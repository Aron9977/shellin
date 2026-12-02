import { useEffect, useRef } from "react";
import type { Task } from "@/data/sample";
import { durationMinutes, fromMinutes, NEW_BLOCK_MINUTES, toMinutes } from "./schedule";
import { sortTodayTasks } from "./tasks";

/**
 * 드래그 (PRD 5장 "드래그 규칙"). 드래그는 일정의 값을 채우거나 비우는 동작이다.
 * 지금 되는 것: 인박스 → 투데이, 투데이 안에서 순서·카테고리 바꾸기, 인박스·투데이 → 타임블록, 타임블록 → 타임블록(길이 유지)
 *
 * 놓을 자리(droppable)의 data
 *   투데이 Category Group: { kind: "today", categoryId, beforeId } — categoryId ""는 기본 그룹 — beforeId는 놓을 자리 바로 아래 일정 (없으면 그룹 맨 끝)
 *   타임블록 Day Columns:  { kind: "timeblock", slot } — slot은 포인터 아래 15분 칸 (없으면 놓을 수 없음)
 */
/** from: 어디서 끌어 왔는지 (인박스 행, 투데이 행, 시간표 위 블록) */
export type DragData = { task: Task; from: "inbox" | "today" | "timeblock" };

/**
 * 드래그 id: 영역마다 따로 붙인다. 시간이 있는 투데이 일정은 투데이와 시간표 두 곳에 함께 보이므로,
 * 일정 id를 그대로 쓰면 한쪽을 잡을 때 다른 쪽도 같이 잡힌다. 일정 id는 data.task.id로 읽는다
 */
export function dragId(from: DragData["from"], taskId: string): string {
  return `${from}:${taskId}`;
}

/** 타임블록에 놓았을 때의 길이(분): 이미 시간이 있으면 그 길이 그대로, 없으면 1시간 (PRD 5장) */
export function blockLength(task: Task): number {
  return task.startTime && task.endTime ? durationMinutes(task.startTime, task.endTime) : NEW_BLOCK_MINUTES;
}

export type TimeSlot = { date: string; start: string };

export type DropData =
  | { kind: "today"; categoryId: string; beforeId: string | null }
  | { kind: "timeblock"; slot: TimeSlot | null };

export const TODAY_DROP_PREFIX = "today-group:";
export const TIMEBLOCK_DROP_ID = "time-table";

/**
 * 놓은 자리에 맞게 바꾼 일정 목록. 놓을 수 없는 자리면 그대로 돌려준다.
 * 목록 순서가 곧 화면 순서라(sort_order는 4단계에서 저장), 투데이 그룹은 보이는 순서대로 다시 줄 세운다.
 */
export function applyDrop(tasks: Task[], id: string, drop: DropData, todayDate: string): Task[] {
  const task = tasks.find((t) => t.id === id);
  if (!task) return tasks;
  const others = tasks.filter((t) => t.id !== id);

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

  if (!drop.slot) return tasks;
  // 인박스·투데이 → 타임블록: date = 놓은 열의 날짜, start_time = 놓은 위치(15분 단위), end_time = 시작 + 1시간
  //   (투데이 일정에 이미 시간이 있으면 그 길이를 유지한다)
  // 타임블록 → 타임블록: date, start_time, end_time 이동 (길이는 유지)
  const { date, start } = drop.slot;
  const moved: Task = { ...task, date, startTime: start, endTime: fromMinutes(toMinutes(start) + blockLength(task)) };
  return task.startTime ? tasks.map((t) => (t.id === id ? moved : t)) : [...others, moved];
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
