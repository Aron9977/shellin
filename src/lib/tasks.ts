import type { Category, Task } from "@/data/sample";
import type { TaskStatus } from "@/types/task";
import { currentSettings } from "./settings-store";
import { daysBetween } from "./schedule";

/**
 * 일정 만들기·바꾸기 (PRD 4장, 5장)
 * 인박스·투데이·타임블록은 같은 tasks 목록을 값(date, start_time, end_time)으로 나눠 보여 준다.
 */

/** 새 일정의 내용. isStarred는 Task Input의 별을 켜고 적었을 때 true */
export type TaskDraft = Pick<Task, "title" | "description"> & { isStarred?: boolean };

/**
 * Task Input 문구 → 제목과 설명 (PRD 5장)
 * "제목/설명" 형식이면 첫 "/"를 기준으로 나눈다. 앞뒤 공백은 지운다.
 * 제목이 비면(빈 입력, "/설명"처럼 "/"로 시작) 일정을 만들지 않고 null을 돌려준다. 제목은 필수다(PRD 4장).
 */
export function parseTaskInput(text: string): TaskDraft | null {
  const slash = text.indexOf("/");
  const title = (slash < 0 ? text : text.slice(0, slash)).trim();
  const description = slash < 0 ? "" : text.slice(slash + 1).trim();
  if (!title) return null;
  return description ? { title, description } : { title };
}

/** 인박스에 넣을 새 일정. date가 없어 인박스에 보인다 */
export function createInboxTask(draft: TaskDraft): Task {
  return {
    id: crypto.randomUUID(),
    status: "not_started",
    isStarred: false,
    ...draft,
  };
}

/**
 * "마감기한 임박": 마감까지 이 일수 이내 (오늘 0 ~ D-3). 지난 마감은 세지 않는다 (PRD 5장, 2026-12-01 결정)
 * 일수는 설정 > 일정 > 마감 임박 기준 (기본 3일)
 */

/**
 * GNB 컨트롤 탭 현황 메뉴의 숫자 (PRD 4장: 저장하지 않고 일정에서 계산)
 *   중요 일정: 별 표시했고 완료하지 않은 일정 (인박스 포함)
 *   마감기한 임박 일정: 완료하지 않았고 마감이 오늘~(마감 임박 기준)일 뒤인 일정
 *   미시작 일정: 날짜를 정했고(투데이·타임블록) 아직 시작하지 않은 일정
 */
export type SummaryKind = "starred" | "dueSoon" | "notStarted";

/** 현황 메뉴 하나에 드는 일정 (숫자와 목록이 같은 규칙을 쓴다) */
export function summaryTasks(tasks: Task[], today: string, kind: SummaryKind): Task[] {
  const open = tasks.filter((t) => t.status !== "completed");
  if (kind === "starred") return open.filter((t) => t.isStarred);
  if (kind === "notStarted") return tasks.filter((t) => t.date && t.status === "not_started");
  const dueSoonDays = currentSettings().dueSoonDays;
  return open.filter((t) => {
    if (!t.dueDate) return false;
    const left = daysBetween(today, t.dueDate);
    return left >= 0 && left <= dueSoonDays;
  });
}

export function taskSummary(tasks: Task[], today: string) {
  return {
    starred: summaryTasks(tasks, today, "starred").length,
    dueSoon: summaryTasks(tasks, today, "dueSoon").length,
    notStarted: summaryTasks(tasks, today, "notStarted").length,
  };
}

/**
 * 현황 목록 순서 (2026-12-04): 마감기한 임박은 마감이 가까운 순, 그 밖에는 날짜·시작 시각 순. 날짜 없는(인박스) 일정은 맨 뒤
 */
export function sortSummaryTasks(tasks: Task[], kind: SummaryKind): Task[] {
  const key = (t: Task) =>
    kind === "dueSoon" ? `${t.dueDate ?? "9999"}${t.date ?? "9999"}${t.startTime ?? "99"}` : `${t.date ?? "9999"}${t.startTime ?? "99"}`;
  return [...tasks].sort((a, b) => key(a).localeCompare(key(b)));
}

/** "D-2", 오늘이면 "D-day", 지났으면 "D+1" */
export function dDayLabel(today: string, dueDate: string): string {
  const left = daysBetween(today, dueDate);
  return left === 0 ? "D-day" : left > 0 ? `D-${left}` : `D+${-left}`;
}

/** 컨트롤 탭 필터. 켜진(true) 상태·카테고리의 일정만 투데이와 타임블록에 보인다 */
export type StatusFilter = Record<TaskStatus, boolean>;
export type CategoryFilter = Record<string, boolean>;

export const ALL_STATUSES: StatusFilter = { not_started: true, in_progress: true, completed: true };
export function allCategories(categories: Category[]): CategoryFilter {
  return Object.fromEntries(categories.map((c) => [c.id, true]));
}

/** 필터를 통과하는지. 카테고리가 없는 일정은 카테고리 필터와 상관없이 보인다 */
export function passesFilters(task: Task, status: StatusFilter, category: CategoryFilter): boolean {
  return status[task.status] && (!task.categoryId || category[task.categoryId] !== false);
}

/**
 * 체크박스를 누를 때마다 바뀌는 상태 (PRD 5장, 2026-12-01 결정)
 * 미완료 → 진행중 → 완료 → 다시 미완료
 */
/**
 * 투데이 카테고리 안 순서 (2026-12-02 결정)
 *   완료한 일정만 맨 아래. 그 밖에는 사용자가 정한 순서 그대로 (끌어서 바꾼다)
 *   설정 > 일정 > 완료 일정 맨 아래로를 끄면 완료한 일정도 정한 순서 그대로
 */
function todayRank(task: Task): number {
  return currentSettings().completedLast && task.status === "completed" ? 1 : 0;
}
export function sortTodayTasks(tasks: Task[]): Task[] {
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((a, b) => todayRank(a.task) - todayRank(b.task) || a.index - b.index)
    .map(({ task }) => task);
}

/**
 * 진행중 일정 이월 (PRD 5장, 2026-12-02 결정)
 * 날짜가 지났는데 아직 진행중인 일정은 오늘로 옮기고, 지정한 시간(start_time·end_time)은 비운다. 완료할 때까지 매일 이어진다.
 * 옮긴 일정은 목록 맨 뒤로 보내서, 투데이 그룹에서 완료 일정 바로 위(다른 미완료·진행중 일정 다음)에 온다.
 */
export function carryOver(tasks: Task[], today: string): Task[] {
  const carried = tasks.filter((t) => t.status === "in_progress" && t.date && t.date < today);
  if (carried.length === 0) return tasks;
  const ids = new Set(carried.map((t) => t.id));
  return [
    ...tasks.filter((t) => !ids.has(t.id)),
    ...carried.map((t) => ({ ...t, date: today, startTime: undefined, endTime: undefined })),
  ];
}

export const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  not_started: "in_progress",
  in_progress: "completed",
  completed: "not_started",
};

/**
 * 카테고리 색으로 고를 수 있는 시맨틱 컬러 토큰 (categories.color에 이 이름을 저장한다).
 * 설정 > 카테고리의 Color Picker 순서 (2026-12-04)
 */
export const CATEGORY_COLORS = [
  "denotives-violet",
  "primary-normal",
  "denotives-skyblue",
  "status-positive",
  "denotives-yellow",
  "denotives-orange",
  "status-negative",
  "denotives-light-brown",
] as const;
