import type { Task } from "@/data/sample";
import { fromMinutes, NEW_BLOCK_MINUTES, toMinutes } from "./schedule";

/**
 * 드래그 (PRD 5장 "드래그 규칙"). 드래그는 일정의 값을 채우거나 비우는 동작이다.
 * 지금 되는 것: 인박스 → 투데이, 인박스 → 타임블록
 *
 * 놓을 자리(droppable)의 data
 *   투데이 Category Group: { kind: "today", categoryId }
 *   타임블록 Day Columns:  { kind: "timeblock", slot } — slot은 포인터 아래 15분 칸 (없으면 놓을 수 없음)
 */
export type DragData = { task: Task };

export type TimeSlot = { date: string; start: string };

export type DropData = { kind: "today"; categoryId: string } | { kind: "timeblock"; slot: TimeSlot | null };

export const TODAY_DROP_PREFIX = "today-group:";
export const TIMEBLOCK_DROP_ID = "time-table";

/** 놓은 자리에 맞게 바뀐 일정. 놓을 수 없는 자리면 null */
export function applyDrop(task: Task, drop: DropData, todayDate: string): Task | null {
  if (drop.kind === "today") {
    // 인박스 → 투데이: date = 투데이의 날짜, category_id = 놓은 그룹
    return { ...task, date: todayDate, categoryId: drop.categoryId };
  }
  if (!drop.slot) return null;
  // 인박스 → 타임블록: date = 놓은 열의 날짜, start_time = 놓은 위치(15분 단위), end_time = 시작 + 1시간
  const { date, start } = drop.slot;
  return { ...task, date, startTime: start, endTime: fromMinutes(toMinutes(start) + NEW_BLOCK_MINUTES) };
}
