"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { TaskDetail, type TaskDetailMode, type TaskDetailValues } from "@/components/TaskDetail";
import { usePathname, useRouter } from "next/navigation";
import { TaskMenu } from "@/components/TaskMenu";
import { TaskSearch } from "@/components/TaskSearch";
import { Alert } from "@/components/ui/Alert";
import { elementAnchor, pointAnchor, type PopoverAnchor, type PopoverPlacement } from "@/components/ui/Popover";
import type { Task } from "@/data/sample";
import type { TaskSource } from "./analytics";
import { hasTimeConflict, TIME_CONFLICT_MESSAGE } from "./drag";
import { useTaskStore } from "./task-store";
import { parseTaskInput } from "./tasks";

/**
 * 일정 수정·삭제·상세 (PRD 5장 "일정 수정·삭제와 상세", 2026-12-04)
 * 홈·설정 어디서든 같은 Task Menu(우클릭), Task Detail(클릭), 삭제 확인(Alert)을 띄우도록 맨 위(app/layout)에 둔다.
 * 목록(투두리스트, 인박스, 타임블록, 월 뷰)은 useTaskPointer로 클릭·더블클릭·우클릭을 연결하고,
 * 더블클릭으로 제목을 그 자리에서 고칠 때는 useInlineTitleEdit을 TextField에 붙인다.
 */
type TaskActions = {
  /** 지금 Task Detail·Task Menu가 떠 있는 일정. 그 일정의 행·블록은 Focused로 보인다 (2026-12-04) */
  activeTaskId: string | null;
  /** 만들고 있는 일정의 처음 값 (Task Detail Mode=Create가 떠 있는 동안). 시간표가 그 자리를 표시한다 (2026-12-10) */
  creating: Partial<TaskDetailValues> | null;
  /** Task Menu (우클릭 자리). source: 어디서 열었는지. 인박스 행이면 "선택", 현황 목록 행이면 "이동" 항목이 더 보인다 (2026-12-14) */
  openMenu: (taskId: string, anchor: PopoverAnchor, source?: TaskMenuSource) => void;
  /** Task Detail Mode=Edit (일정 옆) */
  openDetail: (taskId: string, anchor: PopoverAnchor, placement?: PopoverPlacement) => void;
  /** Task Detail Mode=Create (카테고리 그룹 + 등). defaults로 날짜·카테고리를 미리 채운다 */
  openCreate: (defaults: Partial<TaskDetailValues>, anchor: PopoverAnchor, placement?: PopoverPlacement) => void;
  /** 삭제 확인 창 */
  confirmDelete: (taskId: string) => void;
  /** 여러 일정 삭제 확인 창 (인박스 선택 삭제, 2026-12-14). 지우면 선택 모드도 끝난다 */
  confirmDeleteMany: (taskIds: string[]) => void;
  /**
   * 인박스 선택 모드에서 고른 일정 (2026-12-14). null이면 선택 모드가 아니다.
   * Task Menu의 "선택"으로 시작하고(그 일정이 먼저 골라진다), GNB 인박스 아래 Action Area의 취소·삭제로 끝난다
   */
  selection: string[] | null;
  setSelection: (selection: string[] | null) => void;
  /** 일정이 있는 곳(인박스·투두리스트)으로 가서 그 일정을 잠깐 Focused로 보여 준다 (Task Menu "이동", Task Search 결과) */
  reveal: (taskId: string) => void;
  /** 전체 일정 검색(Task Search) 열기 */
  openSearch: () => void;
};

export type TaskMenuSource = "inbox" | "status-list";

const TaskActionsContext = createContext<TaskActions | null>(null);

/** Toast 문구 (PRD 5장 "일정 수정·삭제와 상세", 2026-12-06) */
export const TASK_UPDATED_MESSAGE = "일정을 수정했어요.";
export const TASK_DELETED_MESSAGE = "일정을 삭제했어요.";
/** 삭제 확인 창의 설명: 지운 일정은 설정 > 휴지통에 남는다 (2026-12-14) */
export const TASK_DELETE_DESCRIPTION = "삭제 후 휴지통에서 확인할 수 있습니다.";

type DetailState = {
  mode: TaskDetailMode;
  taskId?: string;
  values: TaskDetailValues;
  anchor: PopoverAnchor;
  placement: PopoverPlacement;
  /** 만들기 모드를 어디서 열었는지 (분석 이벤트 Task Created). 시간표 칸이면 시작 시간이 미리 채워져 있다 */
  source?: TaskSource;
};

export function TaskActionsProvider({ children }: { children: ReactNode }) {
  const { tasks, categories, today, updateTask, deleteTasks, restoreTask, createTask, notify, revealedId, revealTask } = useTaskStore();
  const router = useRouter();
  const pathname = usePathname();
  const [menu, setMenu] = useState<{ taskId: string; anchor: PopoverAnchor; source?: TaskMenuSource } | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[] | null>(null);
  const [selection, setSelection] = useState<string[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const reveal = (taskId: string) => {
    setMenu(null);
    setDetail(null);
    setSearchOpen(false);
    // 설정 화면에서는 홈으로 먼저 간다 (GNB 인박스는 어느 화면에나 있지만 투두리스트는 홈에만 있다)
    if (pathname !== "/" && tasks.find((t) => t.id === taskId)?.date) router.push("/");
    revealTask(taskId);
  };
  const [detail, setDetail] = useState<DetailState | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const actions: TaskActions = {
    activeTaskId: detail?.taskId ?? menu?.taskId ?? revealedId ?? null,
    creating: detail?.mode === "create" ? detail.values : null,
    openMenu: (taskId, anchor, source) => {
      setDetail(null);
      setMenu({ taskId, anchor, source });
    },
    openDetail: (taskId, anchor, placement = "side") => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const { id: _id, ...values } = task;
      void _id;
      setMenu(null);
      setDetail({ mode: "edit", taskId, values, anchor, placement });
    },
    openCreate: (defaults, anchor, placement = "side") => {
      setMenu(null);
      setDetail({
        mode: "create",
        values: { title: "", status: "not_started", isStarred: false, ...defaults },
        anchor,
        placement,
        source: defaults.startTime ? "timetable" : "today",
      });
    },
    confirmDelete: (taskId) => {
      setMenu(null);
      setDetail(null);
      setDeletingId(taskId);
    },
    confirmDeleteMany: (taskIds) => {
      setMenu(null);
      setDetail(null);
      if (taskIds.length > 0) setDeletingIds(taskIds);
    },
    selection,
    setSelection,
    reveal,
    openSearch: () => {
      setMenu(null);
      setDetail(null);
      setSearchOpen(true);
    },
  };
  /** 일정을 지우고 Toast로 알린다. "취소"를 누르면 휴지통에서 원래 자리(목록 순서)로 되돌린다 */
  const remove = (ids: string[]) => {
    const places = ids.map((id) => ({ id, index: tasks.findIndex((t) => t.id === id) })).filter((p) => p.index >= 0);
    deleteTasks(places.map((p) => p.id));
    notify(places.length > 1 ? `일정 ${places.length}개를 삭제했어요.` : TASK_DELETED_MESSAGE, {
      label: "취소",
      // 앞 순서부터 되돌려야 뒤 일정의 자리가 맞는다
      onClick: () => [...places].sort((a, b) => a.index - b.index).forEach((p) => restoreTask(p.id, p.index)),
    });
  };

  const save = (values: TaskDetailValues) => {
    if (!detail) return;
    // 시간을 정하거나 바꿔 같은 날 다른 일정과 겹치면 저장하지 않는다 (드래그와 같은 규칙)
    if (detail.mode === "edit" && detail.taskId) {
      const next = tasks.map((t) => (t.id === detail.taskId ? { ...values, id: t.id } : t));
      if (hasTimeConflict(tasks, next)) return notify(TIME_CONFLICT_MESSAGE);
      // 바뀐 값이 있을 때만 저장하고 Toast로 알린다 (2026-12-06)
      const before = tasks.find((t) => t.id === detail.taskId);
      const changed = !before || (Object.keys(values) as (keyof TaskDetailValues)[]).some((k) => (values[k] ?? undefined) !== (before[k] ?? undefined));
      if (changed) {
        updateTask(detail.taskId, values);
        notify(TASK_UPDATED_MESSAGE);
      }
    } else {
      if (hasTimeConflict(tasks, [...tasks, { ...values, id: "new" }])) return notify(TIME_CONFLICT_MESSAGE);
      createTask(values, detail.source);
    }
    setDetail(null);
  };

  const menuTask = menu && tasks.find((t) => t.id === menu.taskId);
  const deleting = deletingId ? tasks.find((t) => t.id === deletingId) : undefined;

  return (
    <TaskActionsContext.Provider value={actions}>
      {children}
      {menu && menuTask && (
        <TaskMenu
          anchor={menu.anchor}
          title={menuTask.title}
          onClose={() => setMenu(null)}
          // 인박스 행: 선택(여러 개 골라 삭제), 현황 목록 행: 이동(그 일정이 있는 곳으로)
          actions={
            menu.source === "inbox" ? ["edit", "select", "delete"] : menu.source === "status-list" ? ["edit", "reveal", "delete"] : ["edit", "delete"]
          }
          onSelect={(action) => {
            if (action === "delete") return actions.confirmDelete(menu.taskId);
            if (action === "select") {
              setMenu(null);
              return setSelection([menu.taskId]);
            }
            if (action === "reveal") return reveal(menu.taskId);
            // 수정: 메뉴를 연 자리 옆에 Task Detail
            actions.openDetail(menu.taskId, menu.anchor, "below");
          }}
        />
      )}
      {detail && (
        <TaskDetail
          // 다른 일정을 열면 입력값을 새로 채운다
          key={`${detail.mode}:${detail.taskId ?? "new"}`}
          mode={detail.mode}
          task={detail.values}
          categories={categories}
          today={today}
          anchor={detail.anchor}
          placement={detail.placement}
          onSave={save}
          onDelete={detail.taskId ? () => actions.confirmDelete(detail.taskId!) : undefined}
          onClose={() => setDetail(null)}
        />
      )}
      {deleting && (
        <Alert
          modal
          variant="double-action"
          negative
          title="일정을 삭제할까요?"
          description={TASK_DELETE_DESCRIPTION}
          subAction="취소"
          mainAction="삭제"
          onSubAction={() => setDeletingId(null)}
          onMainAction={() => {
            remove([deleting.id]);
            setDeletingId(null);
          }}
          onClose={() => setDeletingId(null)}
        />
      )}
      {/* 인박스 선택 삭제 (2026-12-14) */}
      {deletingIds && (
        <Alert
          modal
          variant="double-action"
          negative
          title={`일정 ${deletingIds.length}개를 삭제할까요?`}
          description={TASK_DELETE_DESCRIPTION}
          subAction="취소"
          mainAction="삭제"
          onSubAction={() => setDeletingIds(null)}
          onMainAction={() => {
            remove(deletingIds);
            setDeletingIds(null);
            setSelection(null);
          }}
          onClose={() => setDeletingIds(null)}
        />
      )}
      {searchOpen && (
        <TaskSearch tasks={tasks} categories={categories} today={today} onSelect={reveal} onClose={() => setSearchOpen(false)} />
      )}
    </TaskActionsContext.Provider>
  );
}

/** Provider 밖(일부 Storybook 스토리)에서는 null: 클릭·우클릭이 아무것도 하지 않는다 */
export function useTaskActions(): TaskActions | null {
  return useContext(TaskActionsContext);
}

/** 한 번 누르고 이만큼 기다려도 두 번째 누르기가 없으면 클릭으로 본다 (ms). 더블클릭과 나누려고 */
const CLICK_DELAY = 220;
/** 누른 뒤 이만큼(px) 넘게 움직였으면 드래그라 클릭으로 보지 않는다 (드래그 시작 거리와 같다) */
const CLICK_SLOP = 4;

/**
 * 일정 하나(행·블록)의 클릭·더블클릭·우클릭
 *   클릭: Task Detail (일정 옆). 체크박스·별 같은 버튼과 입력칸을 누른 것은 건너뛴다
 *   더블클릭: onDoubleClick(제목 바로 고치기). 주지 않으면 클릭과 같다
 *   우클릭: Task Menu (누른 자리). Task Item의 더보기(⋯) 버튼을 눌러도 Task Menu (버튼 아래)
 * 돌려준 핸들러를 행을 감싼 요소에 붙인다.
 */
export function useTaskPointer(
  taskId: string,
  {
    onDoubleClick,
    placement = "side",
    menuSource,
  }: { onDoubleClick?: () => void; placement?: PopoverPlacement; menuSource?: TaskMenuSource } = {},
) {
  const actions = useTaskActions();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const down = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fromControl = (e: MouseEvent) => Boolean((e.target as HTMLElement).closest("button, input, textarea, [role=checkbox]"));
  return {
    onPointerDown: (e: PointerEvent) => {
      down.current = { x: e.clientX, y: e.clientY };
    },
    onClick: (e: MouseEvent<HTMLElement>) => {
      if (!actions) return;
      // Task Item 호버 때 보이는 더보기(⋯) 버튼: 그 버튼 아래에 Task Menu
      const more = (e.target as HTMLElement).closest("[data-task-more]");
      if (more) return actions.openMenu(taskId, elementAnchor(more), menuSource);
      if (fromControl(e) || e.detail > 1) return;
      const start = down.current;
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_SLOP) return;
      const el = e.currentTarget;
      clearTimeout(timer.current);
      const open = () => actions.openDetail(taskId, elementAnchor(el), placement);
      if (!onDoubleClick) return open();
      timer.current = setTimeout(open, CLICK_DELAY);
    },
    onDoubleClick: (e: MouseEvent<HTMLElement>) => {
      if (!actions || fromControl(e)) return;
      clearTimeout(timer.current);
      if (onDoubleClick) onDoubleClick();
      else actions.openDetail(taskId, elementAnchor(e.currentTarget), placement);
    },
    onContextMenu: (e: MouseEvent) => {
      if (!actions) return;
      e.preventDefault();
      clearTimeout(timer.current);
      actions.openMenu(taskId, pointAnchor(e.clientX, e.clientY), menuSource);
    },
  };
}

/**
 * 더블클릭으로 제목·설명을 그 자리에서 고치기 (투두리스트·인박스 행)
 * TextField(Variant=Underline)에 돌려준 props를 붙인다. Enter·바깥 클릭이면 저장, Esc면 취소, 끝나면 onDone.
 * 입력칸에는 "제목/설명"으로 함께 나온다 (설명이 없으면 제목만). Task Input처럼 첫 "/"로 나눠 둘 다 바꾼다.
 * "/"와 설명을 지우면 설명도 지운다. 제목을 비우면 바꾸지 않는다.
 */
export function useInlineTitleEdit(task: Task, onDone: () => void) {
  const { updateTask } = useTaskStore();
  const [value, setValue] = useState(task.description ? `${task.title}/${task.description}` : task.title);
  const finished = useRef(false);
  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const draft = save ? parseTaskInput(value) : null;
    if (draft && (draft.title !== task.title || draft.description !== task.description)) {
      updateTask(task.id, { title: draft.title, description: draft.description });
    }
    onDone();
  };
  return {
    value,
    autoFocus: true,
    ariaLabel: "제목/설명 고치기",
    // 커서는 글 끝에
    onFocus: (e: { target: HTMLInputElement }) => e.target.setSelectionRange(e.target.value.length, e.target.value.length),
    // 줄바꿈은 넣지 않는다 (제목·설명은 한 줄 값. 길면 칸 안에서 줄바꿈되어 보인다)
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value.replace(/\n/g, " ")),
    onBlur: () => finish(true),
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      // 드래그(키보드 센서)나 목록 단축키로 넘어가지 않게
      e.stopPropagation();
      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
        e.preventDefault();
        finish(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        finish(false);
      }
    },
    // 입력칸을 눌러도 행 드래그가 시작되지 않게
    onPointerDown: (e: PointerEvent) => e.stopPropagation(),
  };
}

/** 이 일정에 Task Detail·Task Menu가 떠 있는지 (행·블록을 Focused로) */
export function useTaskActive(taskId: string): boolean {
  return useTaskActions()?.activeTaskId === taskId;
}
