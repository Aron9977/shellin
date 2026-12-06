"use client";

import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { Toast, ToastAction } from "@/components/ui/Toast";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY, type Category, type Task } from "@/data/sample";
import { categorySnapshotOf, loadUserData, snapshotOf, syncCategories, syncTasks, type SyncedCategories, type SyncedTasks } from "@/lib/db";
import { useSettings } from "@/lib/settings-store";
import { getSupabase } from "@/lib/supabase";
import { carryOver, createInboxTask, NEXT_STATUS, type TaskDraft } from "@/lib/tasks";

/** 방금 추가한 일정을 강조하는 시간 (ms). 지나면 흐려지며 사라진다 */
const FOCUS_DURATION = 600;
/** 일정을 바꾸고 서버에 저장하기까지 기다리는 시간 (ms). 연달아 바꾸면 한 번에 저장한다 */
const SYNC_DELAY = 300;

/**
 * 데이터 모드
 *   loading: 로그인 확인 중 또는 사용자 데이터를 읽는 중 (빈 목록)
 *   demo: 로그인하지 않음. Figma 더미 데이터(오늘 = 2026-10-22), 저장하지 않는다
 *   user: 로그인함. Supabase에서 읽고, 바꾸면 바로 저장한다 (오늘 = 실제 날짜)
 */
export type DataMode = "loading" | "demo" | "user";

/** Toast 오른쪽 버튼 (예: 일정 삭제 뒤 "취소") */
export type ToastActionSpec = { label: string; onClick: () => void };

type TaskStore = {
  /** 모든 일정. 인박스·투데이·타임블록은 이 하나를 값으로 걸러 보여 준다 (PRD 4장) */
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  /** 카테고리 (표시 순서대로) */
  categories: Category[];
  mode: DataMode;
  /** 오늘 날짜 "YYYY-MM-DD". 데모는 Figma 날짜, 로그인하면 실제 날짜 */
  today: string;
  /** 현재 시각 선. 데모는 Figma 시각으로 고정, 로그인하면 undefined(실제 시각, 1분마다 갱신) */
  now?: string;
  /** 방금 추가한 일정들 (Inbox Row Focused로 잠깐 강조) */
  justAddedIds: string[];
  /** 인박스에 새 일정. 인박스 맨 위에 온다 (PRD 5장) */
  addTask: (draft: TaskDraft) => void;
  /** 별: 중요 표시 켜고 끄기 */
  toggleStar: (id: string) => void;
  /** 체크박스: 미완료 → 진행중 → 완료 → 미완료 */
  cycleStatus: (id: string) => void;
  /** 화면 아래 가운데 Toast로 잠깐 알린다. action을 주면 오른쪽에 버튼(예: 삭제 뒤 "취소") */
  notify: (message: string, action?: ToastActionSpec) => void;
  /** 일정 하나의 값을 바꾼다 (Task Detail 저장, 더블클릭 제목 고치기. 2026-12-04) */
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  /** 일정을 지운다 (Task Menu·Task Detail의 삭제) */
  deleteTask: (id: string) => void;
  /** 값을 다 정한 새 일정 (카테고리 그룹 + → Task Detail 만들기). 목록 맨 뒤에 붙는다 */
  createTask: (task: Omit<Task, "id">) => Task;
  /** 카테고리 추가·바꾸기·지우기 (설정 > 카테고리). 지우면 그 일정은 카테고리를 비워 "기본"으로 간다 */
  addCategory: (name: string, color: string) => Category;
  updateCategory: (id: string, patch: Partial<Omit<Category, "id">>) => void;
  /** withTasks: 그 카테고리 일정도 함께 지운다. 아니면 일정은 카테고리를 비워 "기본"으로 (2026-12-04) */
  deleteCategory: (id: string, options?: { withTasks?: boolean }) => void;
};

const TaskStoreContext = createContext<TaskStore | null>(null);

/** 이 기기의 오늘 날짜 "YYYY-MM-DD" */
function localToday(): string {
  return new Date().toLocaleDateString("sv-SE");
}

/**
 * 일정·카테고리 데이터를 화면(홈, 설정)이 함께 쓰도록 맨 위(app/layout)에 둔다.
 * 페이지를 옮겨도 그대로 남아서, 설정 화면 GNB 인박스에 적은 일정이 홈에도 보인다.
 * 4단계(2026-12-03): 로그인하면 계정별로 Supabase tasks·categories에 저장한다 (lib/db). 로그인하지 않으면 더미 데이터.
 */
export function TasksProvider({ children }: { children: ReactNode }) {
  const { ready, user, settings } = useSettings();
  const userId = user?.id ?? null;
  const [mode, setMode] = useState<DataMode>("loading");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [today, setToday] = useState(TODAY);
  // 화면 아래 Toast 하나 (저장 오류, 겹치는 일정, 수정·삭제 알림 등). 버튼이 있으면 함께
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toastAction, setToastAction] = useState<ToastActionSpec | null>(null);
  // 같은 문구를 연달아 띄워도 새로 보이게(타이머를 다시 잰다)
  const [toastKey, setToastKey] = useState(0);
  const notify = (message: string, action?: ToastActionSpec) => {
    setSaveError(message);
    setToastAction(action ?? null);
    setToastKey((k) => k + 1);
  };
  /** 마지막으로 서버와 맞춘 일정·카테고리 (user 모드에서만) */
  const synced = useRef<SyncedTasks | null>(null);
  const syncedCategories = useRef<SyncedCategories | null>(null);

  // 날짜가 지났는데 진행중인 일정은 오늘로 이월하고 시간을 비운다 (PRD 5장).
  // 설정 > 일정 > 진행중 일정 다음 날 이월을 끄면 하지 않는다. 데이터를 읽을 때 한 번 한다
  const carry = settings.carryOver;

  // 로그인 상태가 정해지면 데이터를 읽는다
  useEffect(() => {
    if (!ready) return;
    const supabase = getSupabase();
    synced.current = null;
    if (!supabase || !userId) {
      setMode("demo");
      setToday(TODAY);
      setCategories(CATEGORIES);
      setTasks(carry ? carryOver(SAMPLE_TASKS, TODAY) : SAMPLE_TASKS);
      return;
    }
    let cancelled = false;
    setMode("loading");
    setTasks([]);
    setCategories([]);
    const date = localToday();
    setToday(date);
    loadUserData(supabase, userId)
      .then((data) => {
        if (cancelled) return;
        synced.current = snapshotOf(data.tasks);
        syncedCategories.current = categorySnapshotOf(data.categories);
        setCategories(data.categories);
        // 이월로 바뀐 일정은 아래 저장 단계가 서버에 반영한다
        setTasks(carry ? carryOver(data.tasks, date) : data.tasks);
        setMode("user");
      })
      .catch(() => {
        if (!cancelled) setSaveError("일정을 불러오지 못했어요. 새로고침해 주세요.");
      });
    return () => {
      cancelled = true;
    };
    // 이월 설정은 읽을 때 한 번만 쓴다 (켜고 끌 때마다 다시 읽지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, userId]);

  // 일정·카테고리가 바뀌면 잠깐 기다렸다 서버에 저장한다 (바뀐 것만).
  // 카테고리를 먼저 저장한다: 새 카테고리에 넣은 일정이 그 카테고리보다 먼저 저장되면 DB가 거절한다(외래 키)
  useEffect(() => {
    if (mode !== "user" || !userId || !synced.current || !syncedCategories.current) return;
    const supabase = getSupabase();
    if (!supabase) return;
    const timer = setTimeout(() => {
      const prev = synced.current;
      const prevCategories = syncedCategories.current;
      if (!prev || !prevCategories) return;
      synced.current = snapshotOf(tasks);
      syncedCategories.current = categorySnapshotOf(categories);
      syncCategories(supabase, userId, prevCategories, categories)
        .then(() => syncTasks(supabase, userId, prev, tasks))
        .catch(() => {
          // 실패하면 다음 변경 때 다시 저장하도록 이전 상태로 되돌린다
          synced.current = prev;
          syncedCategories.current = prevCategories;
          setSaveError("저장하지 못했어요. 인터넷 연결을 확인해 주세요.");
        });
    }, SYNC_DELAY);
    return () => clearTimeout(timer);
  }, [tasks, categories, mode, userId]);

  // 저장 오류 Toast는 잠깐 보였다 사라진다
  useEffect(() => {
    if (!saveError) return;
    // 버튼이 있는 Toast는 누를 시간을 더 준다 (5초)
    const timer = setTimeout(
      () => {
        setSaveError(null);
        setToastAction(null);
      },
      toastAction ? 5000 : 3000,
    );
    return () => clearTimeout(timer);
  }, [saveError, toastAction, toastKey]);

  // 연달아 추가해도 앞 일정의 강조를 끊지 않는다 (일정마다 타이머가 따로 돈다)
  const [justAddedIds, setJustAddedIds] = useState<string[]>([]);
  const focusTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = focusTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const addTask = (draft: TaskDraft) => {
    const task = createInboxTask(draft);
    setTasks((prev) => [task, ...prev]);
    setJustAddedIds((prev) => [...prev, task.id]);
    const timer = setTimeout(() => {
      focusTimers.current.delete(timer);
      setJustAddedIds((prev) => prev.filter((id) => id !== task.id));
    }, FOCUS_DURATION);
    focusTimers.current.add(timer);
  };
  const toggleStar = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, isStarred: !t.isStarred } : t)));
  const cycleStatus = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: NEXT_STATUS[t.status] } : t)));
  const updateTask = (id: string, patch: Partial<Omit<Task, "id">>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const deleteTask = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));
  const createTask = (draft: Omit<Task, "id">) => {
    const task: Task = { ...draft, id: crypto.randomUUID() };
    setTasks((prev) => [...prev, task]);
    return task;
  };
  const addCategory = (name: string, color: string) => {
    const category: Category = { id: crypto.randomUUID(), name, color };
    setCategories((prev) => [...prev, category]);
    return category;
  };
  const updateCategory = (id: string, patch: Partial<Omit<Category, "id">>) =>
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const deleteCategory = (id: string, { withTasks = false }: { withTasks?: boolean } = {}) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) =>
      withTasks
        ? prev.filter((t) => t.categoryId !== id)
        : prev.map((t) => (t.categoryId === id ? { ...t, categoryId: undefined } : t)),
    );
  };

  return (
    <TaskStoreContext.Provider
      value={{
        tasks,
        setTasks,
        categories,
        mode,
        today,
        now: mode === "user" ? undefined : SAMPLE_NOW,
        justAddedIds,
        addTask,
        toggleStar,
        cycleStatus,
        notify,
        updateTask,
        deleteTask,
        createTask,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
      {/* 저장·불러오기 오류: 화면 아래 가운데 Toast */}
      {saveError &&
        createPortal(
          <div className="fixed bottom-xl left-1/2 z-50 -translate-x-1/2">
            <Toast
              trailingContent={
                toastAction && (
                  <ToastAction
                    onClick={() => {
                      toastAction.onClick();
                      setSaveError(null);
                      setToastAction(null);
                    }}
                  >
                    {toastAction.label}
                  </ToastAction>
                )
              }
            >
              {saveError}
            </Toast>
          </div>,
          document.body,
        )}
    </TaskStoreContext.Provider>
  );
}

/** 화면이 함께 쓰는 일정 데이터. TasksProvider 안에서만 쓴다 */
export function useTaskStore(): TaskStore {
  const store = useContext(TaskStoreContext);
  if (!store) throw new Error("useTaskStore는 TasksProvider 안에서 써야 합니다");
  return store;
}
