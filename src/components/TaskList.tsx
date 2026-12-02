"use client";

import { useDndMonitor, useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { todayCaption } from "@/lib/schedule";
import { dragId, TODAY_DROP_PREFIX, usePointerPosition, type DragData, type DropData } from "@/lib/drag";
import { cssDuration } from "@/lib/motion";
import { sortTodayTasks } from "@/lib/tasks";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";
import { TextButton } from "./ui/TextButton";

/**
 * Task List (Figma: Task List, Today Panel 안)
 * 카테고리별 Category Group: Header(Text Button Tertiary "업무 ⊕") + Today Row들
 *   안쪽 space/md(위아래)·space/xs(좌우), 그룹 사이 space/xs
 *   Header 안쪽 space/2xs (오른쪽 0)
 * 카테고리가 없는 일정은 맨 위 "기본" 그룹에 모인다 (있을 때만 보인다). + 는 다른 그룹과 같다 (onAddClick("")).
 * 카테고리 안에서 중요 일정(별)은 맨 위로, 완료한 일정은 맨 아래로. 그 밖에는 원래 순서 (lib/tasks sortTodayTasks).
 *   상태를 바꿔 자리가 바뀌면 옛 자리에서 새 자리로 미끄러진다 (--duration-today-reorder, 움직임 줄이기 설정이면 바로 이동)
 * 드래그 (PRD 5장): 인박스 일정이나 투데이 일정을 끌면 커서가 있는 행 사이에 놓을 자리(Today Row Focused, +)가 펼쳐지며 생기고,
 *   커서를 따라 자리를 옮긴다. 놓으면 그 자리에 들어간다.
 *   정렬 규칙과 다른 자리(예: 완료 일정 아래)에 놓으면 잠깐(SETTLE_DELAY) 그 자리에 두었다가 제자리로 미끄러져 간다.
 */
/** 완료 일정 아래에 놓은 일정을 제자리로 올리기 전에 머무는 시간 (ms) */
const SETTLE_DELAY = 400;

type Slot = { categoryId: string; index: number };

/** 기본 그룹의 id. 카테고리 없는 일정이 여기 모인다 (2026-12-02 결정, PRD 5장) */
const UNCATEGORIZED = "";

type TaskListProps = {
  categories: Category[];
  tasks: Task[];
  /** 카테고리 이름 옆 +: 그 카테고리에 일정 추가 (PRD 5장) */
  onAddClick?: (categoryId: string) => void;
  /** 체크박스를 눌렀을 때 (다음 상태는 부모가 정한다: 미완료 → 진행중 → 완료 → 미완료) */
  onStatusClick?: (id: string) => void;
  /** 별을 눌렀을 때 (중요 표시 켜고 끄기) */
  onToggleStar?: (id: string) => void;
};

export function TaskList({ categories, tasks, onAddClick, onStatusClick, onToggleStar }: TaskListProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const lastTops = useRef(new Map<string, number>());

  // 그릴 때마다 각 행의 위치(목록 기준, 스크롤과 무관)를 재서, 바뀐 행은 옛 자리에서 새 자리로 움직인다 (FLIP)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const rootTop = root.getBoundingClientRect().top;
    const styles = getComputedStyle(document.documentElement);
    const duration = cssDuration("--duration-today-reorder");
    const easing = styles.getPropertyValue("--ease-today-reorder").trim() || "ease-out";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, number>();
    rowRefs.current.forEach((el, id) => {
      // 움직이는 중인 행은 지금 transform을 빼고 레이아웃 위치로 기록한다 (안 그러면 멈춰 있던 행까지 조금씩 다시 움직인다)
      const moving = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
      const top = el.getBoundingClientRect().top - rootTop - moving;
      next.set(id, top);
      const before = lastTops.current.get(id);
      if (!reduce && before !== undefined && Math.abs(before - top) > 0.5) {
        // 움직이던 중이면 지금 보이는 자리에서 이어서 움직인다
        el.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && a.cancel());
        el.animate([{ transform: `translateY(${before - top + moving}px)` }, { transform: "none" }], { duration, easing });
      }
    });
    lastTops.current = next;
  });

  // 방금 놓은 일정: SETTLE_DELAY 동안은 정렬하지 않고 놓은 자리에 둔다
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(settleTimer.current), []);
  // 투데이 안에서 끌고 있는 일정: 끄는 동안 원래 행은 접어 두고(놓을 자리가 대신 보인다) 자리 계산에서 뺀다
  const [draggingId, setDraggingId] = useState<string | null>(null);
  // categoryId "" = 기본 (카테고리 없는 일정)
  const allItemsOf = (categoryId: string) => {
    const items = tasks.filter((t) => (t.categoryId ?? UNCATEGORIZED) === categoryId);
    return items.some((t) => t.id === settlingId) ? items : sortTodayTasks(items);
  };
  const itemsOf = (categoryId: string) => allItemsOf(categoryId).filter((t) => t.id !== draggingId);

  // 놓을 자리: 커서가 어느 그룹의 몇 번째 행 사이에 있는지
  const pointer = usePointerPosition();
  const groupRefs = useRef(new Map<string, HTMLElement>());
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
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
  // 투데이에 놓을 수 있는 것: 인박스 일정, 투데이 일정(순서·카테고리 바꾸기). 타임블록 → 투데이는 아직 없음
  const canDrop = (data?: DragData) => data?.from === "inbox" || data?.from === "today";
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
      // 놓은 일정은 놓을 자리(+)가 있던 곳에서 시작한 것으로 기록한다. 안 그러면 FLIP이 원래 자리(투데이에서 끈 경우)에서
      // 새 자리로 움직여, 위에서 한 번 떨어졌다가 앉는 것처럼 보인다
      const slotTop = lastTops.current.get("drop-slot");
      if (slotTop !== undefined) lastTops.current.set(id, slotTop);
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
      className="grid animate-inbox-filter motion-reduce:animate-none"
    >
      <div className="min-h-0 overflow-clip">
        <TodayRow variant="focused" />
      </div>
    </div>
  );

  // 기본: 카테고리 없는 일정(인박스에서 타임블록으로 바로 옮긴 일정 등)이 있을 때만 맨 위에 보인다
  const groups: { id: string; name: string; color?: string }[] = [
    ...(allItemsOf(UNCATEGORIZED).length > 0 || slot?.categoryId === UNCATEGORIZED
      ? [{ id: UNCATEGORIZED, name: "기본" }]
      : []),
    ...categories,
  ];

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
            // 끌고 있는 행은 제자리에서 높이 0으로 접고 숨긴다. 지우거나 display:none으로 하면
            // 손에 든 모양(DragOverlay)의 위치·크기를 잴 수 없어 화면 구석에 그려진다
            className={task.id === draggingId ? "invisible h-0 overflow-hidden" : "relative"}
          >
            <DraggableTodayRow task={task}>
              <TaskItem
                type="today"
                status={task.status}
                title={task.title}
                caption={todayCaption(task)}
                favorite={task.isStarred}
                color={category.color && `var(--${category.color})`}
                onStatusClick={() => onStatusClick?.(task.id)}
                onFavoriteToggle={() => onToggleStar?.(task.id)}
              />
            </DraggableTodayRow>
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
              className="flex py-2xs pl-2xs"
            >
              <TextButton
                trailingIcon="plus-fill" iconClassName="opacity-[var(--opacity-52)]"
                onClick={() => onAddClick?.(category.id)}
                aria-label={`${category.name}에 일정 추가`}
              >
                {category.name}
              </TextButton>
            </header>
            {rows}
          </CategoryGroup>
        );
      })}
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
    >
      {children}
    </section>
  );
}

/**
 * 투데이 행 하나를 끌 수 있게 한다 (PRD 5장: 투데이 → 타임블록).
 * 끄는 동안 손에는 Task Item Today Pressed(Home의 DragOverlay), 원래 자리는 Today Row Empty로 비워 둔다.
 * 4px 움직여야 드래그가 시작돼 체크박스·별은 그대로 누를 수 있다.
 */
function DraggableTodayRow({ task, children }: { task: Task; children: ReactNode }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dragId("today", task.id),
    data: { task, from: "today" } satisfies DragData,
  });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className="cursor-grab touch-none outline-none">
      {isDragging ? <TodayRow variant="empty" /> : <TodayRow>{children}</TodayRow>}
    </div>
  );
}
