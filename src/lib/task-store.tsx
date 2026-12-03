"use client";

import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { SAMPLE_TASKS, TODAY, type Task } from "@/data/sample";
import { useSettings } from "@/lib/settings-store";
import { carryOver, createInboxTask, NEXT_STATUS, type TaskDraft } from "@/lib/tasks";

/** 방금 추가한 일정을 강조하는 시간 (ms). 지나면 흐려지며 사라진다 */
const FOCUS_DURATION = 600;

type TaskStore = {
  /** 모든 일정. 인박스·투데이·타임블록은 이 하나를 값으로 걸러 보여 준다 (PRD 4장) */
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  /** 방금 추가한 일정들 (Inbox Row Focused로 잠깐 강조) */
  justAddedIds: string[];
  /** 인박스에 새 일정. 인박스 맨 위에 온다 (PRD 5장) */
  addTask: (draft: TaskDraft) => void;
  /** 별: 중요 표시 켜고 끄기 */
  toggleStar: (id: string) => void;
  /** 체크박스: 미완료 → 진행중 → 완료 → 미완료 */
  cycleStatus: (id: string) => void;
};

const TaskStoreContext = createContext<TaskStore | null>(null);

/**
 * 일정 데이터를 화면(홈, 설정)이 함께 쓰도록 맨 위(app/layout)에 둔다.
 * 페이지를 옮겨도 그대로 남아서, 설정 화면 GNB 인박스에 적은 일정이 홈에도 보인다.
 * 아직 저장하지 않는다: 가짜 데이터로 시작하고 새로고침하면 처음으로 돌아간다. 4단계에서 Supabase로 바꾼다.
 */
export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  // 날짜가 지났는데 진행중인 일정은 오늘로 이월하고 시간을 비운다 (PRD 5장). 4단계에서 실제 날짜·저장으로 바꾼다
  // 설정 > 일정 > 진행중 일정 다음 날 이월을 끄면 하지 않는다. 설정(로그인 사용자 값)을 읽은 뒤에 한다
  const { ready, settings } = useSettings();
  useEffect(() => {
    if (ready && settings.carryOver) setTasks((prev) => carryOver(prev, TODAY));
  }, [ready, settings.carryOver]);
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

  return (
    <TaskStoreContext.Provider value={{ tasks, setTasks, justAddedIds, addTask, toggleStar, cycleStatus }}>
      {children}
    </TaskStoreContext.Provider>
  );
}

/** 화면이 함께 쓰는 일정 데이터. TasksProvider 안에서만 쓴다 */
export function useTaskStore(): TaskStore {
  const store = useContext(TaskStoreContext);
  if (!store) throw new Error("useTaskStore는 TasksProvider 안에서 써야 합니다");
  return store;
}
