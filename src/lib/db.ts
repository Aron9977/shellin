import type { SupabaseClient } from "@supabase/supabase-js";
import { CATEGORIES, type Category, type Task } from "@/data/sample";
import type { TaskStatus } from "@/types/task";

/**
 * Supabase tasks·categories 읽기와 쓰기 (PRD 4장, 테이블은 supabase/schema.sql).
 * 화면은 camelCase(Task), DB는 snake_case 열. 목록 순서는 sort_order로 저장한다.
 * 본인 행만 보이는 것은 DB의 Row Level Security가 보장한다.
 */

type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  status: TaskStatus;
  is_starred: boolean;
  date: string | null;
  start_time: string | null;
  end_time: string | null;
  due_date: string | null;
  sort_order: number;
};

type CategoryRow = { id: string; name: string; color: string; sort_order: number };

/** "09:30:00" → "09:30" */
const hhmm = (time: string | null) => (time ? time.slice(0, 5) : undefined);

function fromTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    categoryId: row.category_id ?? undefined,
    status: row.status,
    isStarred: row.is_starred,
    date: row.date ?? undefined,
    startTime: hhmm(row.start_time),
    endTime: hhmm(row.end_time),
    dueDate: row.due_date ?? undefined,
  };
}

function toTaskRow(task: Task, sortOrder: number, userId: string) {
  return {
    id: task.id,
    user_id: userId,
    title: task.title,
    description: task.description ?? null,
    category_id: task.categoryId ?? null,
    status: task.status,
    is_starred: task.isStarred,
    date: task.date ?? null,
    start_time: task.startTime ?? null,
    end_time: task.endTime ?? null,
    due_date: task.dueDate ?? null,
    sort_order: sortOrder,
  };
}

/** 처음 로그인한 사람에게 만들어 주는 기본 카테고리 4종 (PRD 2장: 업무, 학업, 개인, 루틴) */
async function seedCategories(supabase: SupabaseClient, userId: string): Promise<void> {
  const rows = CATEGORIES.map((c, i) => ({ user_id: userId, name: c.name, color: c.color, sort_order: i }));
  // 두 번 실행돼도(새로고침 경쟁) 같은 이름은 건너뛴다: unique (user_id, name)
  const { error } = await supabase.from("categories").upsert(rows, { onConflict: "user_id,name", ignoreDuplicates: true });
  if (error) throw error;
}

/** 로그인한 사용자의 카테고리와 일정. 카테고리가 하나도 없으면 기본 4종을 만든다 */
export async function loadUserData(supabase: SupabaseClient, userId: string): Promise<{ categories: Category[]; tasks: Task[] }> {
  const readCategories = () =>
    supabase.from("categories").select("id, name, color, sort_order").order("sort_order").returns<CategoryRow[]>();
  let { data: categoryRows, error } = await readCategories();
  if (error) throw error;
  if (!categoryRows || categoryRows.length === 0) {
    await seedCategories(supabase, userId);
    ({ data: categoryRows, error } = await readCategories());
    if (error) throw error;
  }
  const { data: taskRows, error: taskError } = await supabase
    .from("tasks")
    .select("id, title, description, category_id, status, is_starred, date, start_time, end_time, due_date, sort_order")
    .order("sort_order")
    .returns<TaskRow[]>();
  if (taskError) throw taskError;
  return {
    categories: (categoryRows ?? []).map(({ id, name, color }) => ({ id, name, color })),
    tasks: (taskRows ?? []).map(fromTaskRow),
  };
}

/** 마지막으로 서버에 맞춰 둔 상태: 일정 id → (일정, 목록 순서) */
export type SyncedTasks = Map<string, { task: Task; index: number }>;

export function snapshotOf(tasks: Task[]): SyncedTasks {
  return new Map(tasks.map((task, index) => [task.id, { task, index }]));
}

function sameTask(a: Task, b: Task): boolean {
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.categoryId === b.categoryId &&
    a.status === b.status &&
    a.isStarred === b.isStarred &&
    a.date === b.date &&
    a.startTime === b.startTime &&
    a.endTime === b.endTime &&
    a.dueDate === b.dueDate
  );
}

/**
 * 화면의 일정 목록을 서버에 맞춘다. 바뀐(또는 순서가 바뀐) 일정만 upsert하고, 사라진 일정은 지운다.
 * 화면의 모든 일정 변경(추가, 상태, 별, 드래그)은 목록 전체를 새로 만드는 방식이라, 여기서 한 번에 비교해 저장한다.
 */
export async function syncTasks(supabase: SupabaseClient, userId: string, prev: SyncedTasks, tasks: Task[]): Promise<void> {
  const changed = tasks
    .map((task, index) => ({ task, index }))
    .filter(({ task, index }) => {
      const old = prev.get(task.id);
      return !old || old.index !== index || !sameTask(old.task, task);
    })
    .map(({ task, index }) => toTaskRow(task, index, userId));
  const ids = new Set(tasks.map((t) => t.id));
  const removed = [...prev.keys()].filter((id) => !ids.has(id));

  if (changed.length > 0) {
    const { error } = await supabase.from("tasks").upsert(changed);
    if (error) throw error;
  }
  if (removed.length > 0) {
    const { error } = await supabase.from("tasks").delete().in("id", removed);
    if (error) throw error;
  }
}
