"use client";

import { useDndMonitor, useDraggable, useDroppable } from "@dnd-kit/core";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { taskCaption } from "@/lib/task-caption";
import { dragId, TODAY_DROP_PREFIX, useCopyHeld, usePointerPosition, type DragData, type DropData } from "@/lib/drag";
import { useFlip, useOpenOnce } from "@/lib/flip";
import { useInlineTitleEdit, useTaskActions, useTaskPointer } from "@/lib/task-actions";
import { sortTodayTasks } from "@/lib/tasks";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";
import { elementAnchor } from "./ui/Popover";
import { TextButton } from "./ui/TextButton";
import { TextField } from "./ui/TextField";

/**
 * Task List (Figma: Task List, Today Panel 안)
 * 카테고리별 Category Group: Header(Text Button Tertiary "업무 ⊕") + Today Row들
 *   안쪽 space/md(위아래)·space/2xs(좌우, 4px), 그룹 사이 space/xs
 *   Header 위아래 space/2xs, 왼쪽 space/xs(8px), 오른쪽 0
 * 카테고리가 없는 일정은 맨 위 "기본" 그룹에 모인다 (비어 있어도 늘 보인다). + 는 다른 그룹과 같다 (onAddClick("")).
 * 카테고리 안에서 중요 일정(별)은 맨 위로, 완료한 일정은 맨 아래로. 그 밖에는 원래 순서 (lib/tasks sortTodayTasks).
 *   상태를 바꿔 자리가 바뀌면 옛 자리에서 새 자리로 미끄러진다 (--duration-today-reorder, 움직임 줄이기 설정이면 바로 이동)
 * 드래그 (PRD 5장): 인박스 일정이나 투데이 일정을 끌면 커서가 있는 행 사이에 놓을 자리(Today Row Empty, 회색 칸)가 펼쳐지며 생기고,
 *   커서를 따라 자리를 옮긴다. 놓으면 그 자리에 들어간다.
 *   정렬 규칙과 다른 자리(예: 완료 일정 아래)에 놓으면 잠깐(SETTLE_DELAY) 그 자리에 두었다가 제자리로 미끄러져 간다.
 * 수정·상세 (2026-12-04, lib/task-actions): 행 클릭 → Task Detail, 우클릭 → Task Menu,
 *   더블클릭 → 행이 그 자리에서 TextField(Underline)로 바뀌고 "제목/설명"을 함께 고친다(Enter 저장, Esc 취소).
 *   카테고리 이름 옆 + → Task Detail 만들기(날짜 = 이 목록의 날짜, 카테고리 = 그 그룹)
 */
/** 완료 일정 아래에 놓은 일정을 제자리로 올리기 전에 머무는 시간 (ms) */
const SETTLE_DELAY = 400;
/** 완료한 일정이 제자리에 머무는 시간: 체크박스 원이 퍼지는 동안(--duration-status-complete) 그대로 두었다가 아래로 미끄러진다 (2026-12-15) */
const COMPLETE_HOLD = 400;

type Slot = { categoryId: string; index: number };

/**
 * 투데이가 보고 있는 날짜. Today Panel(보호된 컴포넌트)이 Task List에 날짜를 넘기지 않아 Home이 이 값으로 알려 준다.
 * 카테고리 그룹 + 로 만드는 일정의 날짜
 */
export const TodayDateContext = createContext<string | undefined>(undefined);

/**
 * 첫 사용 안내 2단계의 끄는 시연 (2026-12-16). 실제 드래그가 아니라 dnd-kit이 모르므로 Home이 이 값으로 알려 준다.
 *   slot: 손에 든 일정이 투두리스트 위에 오면 그 그룹 끝에 놓을 자리(Today Row Empty)를 실제 드래그처럼 펼친다
 *   landing: 놓은 일정(id)이 손에 들려 있던 자리(화면 좌표)에서 제자리로 내려앉게 한다 (실제 드래그의 onDragEnd와 같다)
 */
export const TodayDemoDropContext = createContext<{
  slot: { categoryId: string } | null;
  landing: { id: string; top: number; left: number } | null;
}>({ slot: null, landing: null });

/** 기본 그룹의 id. 카테고리 없는 일정이 여기 모인다 (2026-12-02 결정, PRD 5장) */
const UNCATEGORIZED = "";

type TaskListProps = {
  categories: Category[];
  tasks: Task[];
  /** 이 목록의 날짜 (+ 로 만드는 일정의 날짜). 없으면 목록 일정의 날짜 */
  date?: string;
  /** 오늘 날짜 (행 보조 문구의 마감기한 D-day 계산). 없으면 기기의 오늘 */
  today?: string;
  /**
   * Add Category = True | False (2026-12-14). True면 목록 맨 아래에 "새 카테고리 추가"(Text Button Assistive, 아이콘 없음)가 보인다.
   * 누르면 설정 > 카테고리로 가서 추가 입력란이 바로 열린다. 홈은 사용자가 기본 카테고리 말고 직접 더한 카테고리가 없을 때만 켠다
   */
  addCategory?: boolean;
  onAddCategory?: () => void;
  /** 체크박스를 눌렀을 때 (다음 상태는 부모가 정한다: 미완료 → 진행중 → 완료 → 미완료) */
  onStatusClick?: (id: string) => void;
  /** 별을 눌렀을 때 (중요 표시 켜고 끄기) */
  onToggleStar?: (id: string) => void;
};

export function TaskList({ categories, tasks, date, today: todayProp, addCategory = false, onAddCategory, onStatusClick, onToggleStar }: TaskListProps) {
  const today = todayProp ?? new Date().toLocaleDateString("sv-SE");
  const rootRef = useRef<HTMLDivElement>(null);
  const actions = useTaskActions();
  // 더블클릭으로 제목을 고치는 중인 일정
  const [editingId, setEditingId] = useState<string | null>(null);
  // 날짜: prop → Home이 알려 준 투데이 날짜 → 목록 일정의 날짜 → 오늘(로컬)
  const contextDate = useContext(TodayDateContext);
  const listDate = date ?? contextDate ?? tasks.find((t) => t.date)?.date ?? new Date().toLocaleDateString("sv-SE");
  const addTo = (categoryId: string, header: HTMLElement) => {
    actions?.openCreate({ date: listDate, categoryId: categoryId || undefined }, elementAnchor(header));
  };
  const rowRefs = useRef(new Map<string, HTMLElement>());
  // 순서가 바뀌면 옛 자리에서 새 자리로 미끄러진다 (FLIP)
  // 놓은 일정이 내려앉기 시작할 가로 자리 (손에 들려 있던 자리. useFlip이 한 번 쓰고 비운다)
  const startLefts = useRef(new Map<string, number>());
  const lastTops = useFlip(rootRef, rowRefs, startLefts);

  // 방금 놓은 일정: SETTLE_DELAY 동안은 정렬하지 않고 놓은 자리에 둔다
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(settleTimer.current), []);
  // 투데이 안에서 끌고 있는 일정: 원래 행은 제자리에 Focused로 남기고, 놓을 자리 계산에서만 뺀다.
  // Alt/Option을 누르고 있으면 복사라서 자리 계산에도 그대로 둔다
  const [movingId, setDraggingId] = useState<string | null>(null);
  const copying = useCopyHeld();
  const draggingId = copying ? null : movingId;
  // categoryId "" = 기본 (카테고리 없는 일정)
  // 방금 완료한 일정: COMPLETE_HOLD 동안은 완료 전 자리에 두고(원이 퍼지는 것을 보여 준다), 그 뒤 정렬되며 아래로 미끄러진다(FLIP)
  const statusKey = tasks.map((t) => `${t.id}:${t.status}`).join(",");
  const [prevStatus, setPrevStatus] = useState(() => ({ key: statusKey, map: new Map(tasks.map((t) => [t.id, t.status])) }));
  const [holding, setHolding] = useState<ReadonlySet<string>>(new Set());
  if (prevStatus.key !== statusKey) {
    const done = tasks.filter((t) => t.status === "completed" && prevStatus.map.has(t.id) && prevStatus.map.get(t.id) !== "completed");
    setPrevStatus({ key: statusKey, map: new Map(tasks.map((t) => [t.id, t.status])) });
    if (done.length > 0) setHolding(new Set([...holding, ...done.map((t) => t.id)]));
  }
  useEffect(() => {
    if (holding.size === 0) return;
    const timer = setTimeout(() => setHolding(new Set()), COMPLETE_HOLD);
    return () => clearTimeout(timer);
  }, [holding]);
  const allItemsOf = (categoryId: string) => {
    const items = tasks.filter((t) => (t.categoryId ?? UNCATEGORIZED) === categoryId);
    if (items.some((t) => t.id === settlingId)) return items;
    if (holding.size === 0) return sortTodayTasks(items);
    // 머무는 일정은 아직 완료 전인 것처럼 정렬한다
    const order = sortTodayTasks(items.map((t) => (holding.has(t.id) ? { ...t, status: "in_progress" as const } : t))).map((t) => t.id);
    return order.map((id) => items.find((t) => t.id === id)!);
  };
  const itemsOf = (categoryId: string) => allItemsOf(categoryId).filter((t) => t.id !== draggingId);

  // 놓을 자리: 커서가 어느 그룹의 몇 번째 행 사이에 있는지
  const pointer = usePointerPosition();
  const groupRefs = useRef(new Map<string, HTMLElement>());
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [dragSlot, setSlot] = useState<Slot | null>(null);
  // 시연의 놓을 자리는 그 그룹 끝 (실제 드래그가 있으면 그쪽이 먼저)
  const demo = useContext(TodayDemoDropContext);
  const slot: Slot | null = dragSlot ?? (demo.slot && { categoryId: demo.slot.categoryId, index: itemsOf(demo.slot.categoryId).length });
  // 시연에서 놓은 일정: 손에 들려 있던 자리에서 시작한 것으로 기록한다 (useFlip이 다음 레이아웃에서 쓴다)
  const landedRef = useRef<object | null>(null);
  if (demo.landing && landedRef.current !== demo.landing) {
    landedRef.current = demo.landing;
    const root = rootRef.current?.getBoundingClientRect();
    const slotEl = slotRef.current?.getBoundingClientRect();
    if (root) lastTops.current.set(demo.landing.id, demo.landing.top - root.top);
    if (slotEl) startLefts.current.set(demo.landing.id, demo.landing.left - slotEl.left);
  }
  // 놓을 자리는 처음 나타날 때만 펼쳐진다 (옮길 때마다 다시 펼쳐지지 않게, lib/flip useOpenOnce)
  useOpenOnce(slotRef, slot !== null);
  // 놓을 자리가 처음 펼쳐질 때는 자리 높이가 0에서 커지며 아래 행을 밀어 준다. FLIP까지 돌면 아래 행이 먼저 위로 튀었다가
  // 내려온다(2026-12-16, 온보딩 2단계에서 발견). 그래서 이때만 아래 행의 FLIP을 멈춘다
  const slotShown = slot !== null;
  const slotShownBefore = useRef(false);
  useLayoutEffect(() => {
    const appeared = slotShown && !slotShownBefore.current;
    slotShownBefore.current = slotShown;
    if (!appeared) return;
    rowRefs.current.forEach((row, id) => {
      if (id !== "drop-slot") row.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && a.cancel());
    });
  }, [slotShown]);
  const slotAt = (categoryId: string): number => {
    const group = groupRefs.current.get(categoryId);
    const ids = itemsOf(categoryId).map((t) => t.id);
    if (!group) return ids.length;
    // 행의 레이아웃 위치(움직이는 중인 transform 제외)로 잰다. 놓을 자리 아래 행은 자리 높이만큼 빼서, 자리가 없을 때 위치로 비교한다
    const y = pointer.current.y - group.getBoundingClientRect().top;
    const slotHeight = slot?.categoryId === categoryId ? (slotRef.current?.offsetHeight ?? 0) : 0;
    for (let i = 0; i < ids.length; i++) {
      const row = rowRefs.current.get(ids[i]);
      if (!row) continue;
      const shift = slot?.categoryId === categoryId && i >= slot.index ? slotHeight : 0;
      if (y < row.offsetTop - shift + row.offsetHeight / 2) return i;
    }
    return ids.length;
  };
  // 투데이에 놓을 수 있는 것: 인박스·투데이·타임블록 일정 모두 (타임블록에서 오면 시간을 비운다)
  const canDrop = (data?: DragData) => Boolean(data);
  useDndMonitor({
    onDragStart(event) {
      const data = event.active.data.current as DragData | undefined;
      if (data?.from !== "today") return;
      // 투데이 행을 들면 그 자리에 놓을 자리가 바로 생긴다 (원래 행 대신)
      const categoryId = data.task.categoryId ?? UNCATEGORIZED;
      setDraggingId(data.task.id);
      setSlot({ categoryId, index: Math.max(0, allItemsOf(categoryId).findIndex((t) => t.id === data.task.id)) });
    },
    onDragMove(event) {
      if (!canDrop(event.active.data.current as DragData | undefined)) return setSlot(null);
      const overId = String(event.over?.id ?? "");
      if (!overId.startsWith(TODAY_DROP_PREFIX)) {
        // 그룹 사이 빈틈(space/xs)에서는 놓을 자리를 그대로 둔다. 없앴다 다시 만들면 아래 그룹이 위아래로 흔들린다
        const root = rootRef.current?.getBoundingClientRect();
        const { x, y } = pointer.current;
        const inList = root && x >= root.left && x <= root.right && y >= root.top && y <= root.bottom;
        if (!inList) setSlot(null);
        return;
      }
      const categoryId = overId.slice(TODAY_DROP_PREFIX.length);
      const index = slotAt(categoryId);
      setSlot((prev) => (prev?.categoryId === categoryId && prev.index === index ? prev : { categoryId, index }));
    },
    onDragEnd(event) {
      setSlot(null);
      setDraggingId(null);
      if (!canDrop(event.active.data.current as DragData | undefined)) return;
      if (!String(event.over?.id ?? "").startsWith(TODAY_DROP_PREFIX)) return;
      const id = (event.active.data.current as DragData).task.id;
      // 복사로 놓았으면 원래 일정은 제자리에 그대로 있다 (새 일정은 처음 나타나는 행이라 움직이지 않는다)
      if (copying && (event.active.data.current as DragData).from !== "inbox") return;
      // 놓은 일정은 손에 들려 있던 자리에서 시작한 것으로 기록해, 거기서 제자리로 한 번에 내려앉게 한다 (2026-12-10).
      // 이전에는 놓을 자리(회색 칸)에서 시작해서, 손에 있던 일정이 칸 자리로 툭 옮겨졌다가(끊김) 다시 미끄러졌다.
      // 손 자리를 모르면 놓을 자리에서 시작한다. 원래 자리(투데이에서 끈 경우)에서 시작하면 위에서 떨어지는 것처럼 보인다
      const held = event.active.rect.current.translated;
      const root = rootRef.current?.getBoundingClientRect();
      const slotEl = slotRef.current?.getBoundingClientRect();
      const slotTop = lastTops.current.get("drop-slot");
      if (held && root && slotEl) {
        lastTops.current.set(id, held.top - root.top);
        startLefts.current.set(id, held.left - slotEl.left);
      } else if (slotTop !== undefined) lastTops.current.set(id, slotTop);
      else lastTops.current.delete(id);
      setSettlingId(id);
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => setSettlingId(null), SETTLE_DELAY);
    },
    onDragCancel: () => {
      setSlot(null);
      setDraggingId(null);
    },
  });

  const dropSlot = (
    // 펼쳐지며 나타난다 (인박스 필터와 같은 움직임). 커서를 따라 자리를 옮길 때는 다른 행처럼 미끄러진다
    <div
      key="drop-slot"
      ref={(el) => {
        slotRef.current = el;
        if (el) rowRefs.current.set("drop-slot", el);
        else rowRefs.current.delete("drop-slot");
      }}
      className="grid"
    >
      <div className="min-h-0 overflow-clip">
        {/* 놓을 자리: + 아이콘 없이 회색 칸만 (Today Row Empty) */}
        <TodayRow variant="empty" />
      </div>
    </div>
  );

  // 기본: 카테고리 없는 일정(인박스에서 타임블록으로 바로 옮긴 일정 등)이 모인다. 비어 있어도 늘 맨 위에 있어
  // 인박스 일정을 끌어 놓을 수 있다
  const groups: { id: string; name: string; color?: string }[] = [{ id: UNCATEGORIZED, name: "기본" }, ...categories];

  return (
    <div ref={rootRef} className="flex flex-col gap-xs px-xs py-md">
      {groups.map((category) => {
        const items = itemsOf(category.id);
        const slotIndex = slot?.categoryId === category.id ? slot.index : -1;
        const row = (task: Task) => (
          <div
            key={task.id}
            ref={(el) => {
              if (el) rowRefs.current.set(task.id, el);
              else rowRefs.current.delete(task.id);
            }}
            // 끌고 있는 행은 숨기지 않고 제자리에 Focused로 남긴다 (같은 날 타임블록에 놓으면 투두리스트에 그대로 있으니까).
            // 놓을 자리는 회색 칸이 따로 보여 준다. GNB나 다른 날짜로 옮기면 놓는 순간 데이터가 바뀌어 사라진다
            className="relative"
            data-onboarding="today-row"
            data-task-id={task.id}
          >
            {editingId === task.id ? (
              // 더블클릭: 행 자리에 TextField(Underline). "제목/설명", 세 줄 넘으면 안에서 스크롤
              <TodayRow>
                <InlineTitleField task={task} onDone={() => setEditingId(null)} />
              </TodayRow>
            ) : (
              <TaskRowPointer taskId={task.id} onDoubleClick={() => setEditingId(task.id)}>
                <DraggableTodayRow task={task}>
                  <TaskItem
                    type="today"
                    // 끄는 중이거나 Task Detail·Task Menu가 떠 있는 일정은 Focused
                    interaction={task.id === movingId || task.id === actions?.activeTaskId ? "focused" : "default"}
                    status={task.status}
                    title={task.title}
                    caption={taskCaption(task, today)}
                    favorite={task.isStarred}
                    color={category.color && `var(--${category.color})`}
                    onStatusClick={() => onStatusClick?.(task.id)}
                    onFavoriteChange={() => onToggleStar?.(task.id)}
                  />
                </DraggableTodayRow>
              </TaskRowPointer>
            )}
          </div>
        );
        const rows: ReactNode[] = items.map(row);
        if (slotIndex >= 0) rows.splice(slotIndex, 0, dropSlot);
        // 끌고 있는 행은 원래 자리(바로 앞 일정 다음)에 둔다
        const all = allItemsOf(category.id);
        const draggedIndex = all.findIndex((t) => t.id === draggingId);
        if (draggedIndex >= 0) {
          const prevKey = draggedIndex > 0 ? all[draggedIndex - 1].id : null;
          const at = prevKey ? rows.findIndex((r) => (r as { key?: string }).key === prevKey) + 1 : 0;
          rows.splice(at, 0, row(all[draggedIndex]));
        }
        return (
          <CategoryGroup
            key={category.id}
            categoryId={category.id}
            beforeId={slotIndex >= 0 ? (items[slotIndex]?.id ?? null) : null}
            groupRef={(el) => {
              if (el) groupRefs.current.set(category.id, el);
              else groupRefs.current.delete(category.id);
            }}
          >
            {/* 제목도 행처럼 위치가 바뀌면 미끄러진다 (놓을 자리가 다른 그룹으로 옮겨 갈 때 툭 튀지 않게) */}
            <header
              ref={(el) => {
                if (el) rowRefs.current.set(`header:${category.id}`, el);
                else rowRefs.current.delete(`header:${category.id}`);
              }}
              // 아래 space/xs: 카테고리 이름과 첫 일정 사이 8 (2026-12-03 요청)
              className="flex pt-2xs pb-xs pl-xs"
            >
              <TextButton
                trailingIcon="plus-fill" iconClassName="opacity-[var(--opacity-52)]"
                onClick={(e) => addTo(category.id, e.currentTarget)}
                aria-label={`${category.name}에 일정 추가`}
              >
                {category.name}
              </TextButton>
            </header>
            {rows}
          </CategoryGroup>
        );
      })}
      {addCategory && (
        <div className="flex pt-2xs pl-xs">
          <TextButton variant="assistive" onClick={onAddCategory}>
            새 카테고리 추가
          </TextButton>
        </div>
      )}
    </div>
  );
}

/**
 * Category Group: 인박스 일정을 끌어 놓을 수 있다 (PRD 5장: date = 투데이 날짜, category_id = 놓은 그룹).
 * 놓을 자리는 beforeId(놓을 자리 바로 아래 일정, 없으면 그룹 맨 끝)로 Home에 전한다.
 */
function CategoryGroup({
  categoryId,
  beforeId,
  groupRef,
  children,
}: {
  categoryId: string;
  beforeId: string | null;
  groupRef: (el: HTMLElement | null) => void;
  children: ReactNode;
}) {
  const { setNodeRef } = useDroppable({
    id: `${TODAY_DROP_PREFIX}${categoryId}`,
    data: { kind: "today", categoryId, beforeId } satisfies DropData,
  });
  return (
    // relative: 행의 offsetTop을 그룹 기준으로 잰다 (놓을 자리 계산)
    <section
      ref={(el) => {
        setNodeRef(el);
        groupRef(el);
      }}
      className="relative flex flex-col"
      // 첫 사용 안내 자동 시연이 끌어 놓을 그룹을 찾는다
      data-onboarding="today-group"
      data-category-id={categoryId}
    >
      {children}
    </section>
  );
}

/**
 * 투데이 행 하나를 끌 수 있게 한다 (PRD 5장: 투데이 → 타임블록).
 * 끄는 동안 손에는 Task Item Today Pressed(Home의 DragOverlay). 원래 행은 Task List가 접어 둔다 (Alt/Option 복사면 그대로 보인다).
 * 4px 움직여야 드래그가 시작돼 체크박스·별은 그대로 누를 수 있다.
 */
function DraggableTodayRow({ task, children }: { task: Task; children: ReactNode }) {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: dragId("today", task.id),
    data: { task, from: "today" } satisfies DragData,
  });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className="cursor-grab touch-none outline-none">
      <TodayRow>{children}</TodayRow>
    </div>
  );
}

/** 행 하나의 클릭(Task Detail)·더블클릭(제목 고치기)·우클릭(Task Menu). 드래그 손잡이 바깥에서 받는다 */
function TaskRowPointer({ taskId, onDoubleClick, children }: { taskId: string; onDoubleClick: () => void; children: ReactNode }) {
  const handlers = useTaskPointer(taskId, { onDoubleClick });
  return <div {...handlers}>{children}</div>;
}

/** 더블클릭한 행의 "제목/설명" 입력칸 (TextField Underline, Figma 21:47547). 세 줄 넘으면 안에서 스크롤. Enter·바깥 클릭 저장, Esc 취소 */
function InlineTitleField({ task, onDone }: { task: Task; onDone: () => void }) {
  const field = useInlineTitleEdit(task, onDone);
  return <TextField variant="underline" textDisplay="wrap" {...field} />;
}
