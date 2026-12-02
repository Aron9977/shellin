"use client";

import { useDndContext, useDroppable } from "@dnd-kit/core";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { todayCaption } from "@/lib/schedule";
import { TODAY_DROP_PREFIX, type DropData } from "@/lib/drag";
import { cssDuration } from "@/lib/motion";
import { sortByStatus } from "@/lib/tasks";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";
import { TextButton } from "./ui/TextButton";

/**
 * Task List (Figma: Task List, Today Panel 안)
 * 카테고리별 Category Group: Header(Text Button Tertiary "업무 ⊕") + Today Row들
 *   안쪽 space/md(위아래)·space/xs(좌우), 그룹 사이 space/xs
 *   Header 안쪽 space/2xs (오른쪽 0)
 * 카테고리 안에서 완료한 일정만 아래로 내린다. 미완료·진행중은 자리를 그대로 둔다 (원래 순서).
 *   상태를 바꿔 자리가 바뀌면 옛 자리에서 새 자리로 미끄러진다 (--duration-today-reorder, 움직임 줄이기 설정이면 바로 이동)
 */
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
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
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
      const top = el.getBoundingClientRect().top - rootTop;
      next.set(id, top);
      const before = lastTops.current.get(id);
      if (!reduce && before !== undefined && Math.abs(before - top) > 0.5) {
        el.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], { duration, easing });
      }
    });
    lastTops.current = next;
  });

  return (
    <div ref={rootRef} className="flex flex-col gap-xs px-xs py-md">
      {categories.map((category) => {
        const items = sortByStatus(tasks.filter((t) => t.categoryId === category.id));
        return (
          <CategoryGroup key={category.id} categoryId={category.id}>
            <header className="flex py-2xs pl-2xs">
              <TextButton
                trailingIcon="plus-fill" iconClassName="opacity-[var(--opacity-52)]"
                onClick={() => onAddClick?.(category.id)}
                aria-label={`${category.name}에 일정 추가`}
              >
                {category.name}
              </TextButton>
            </header>
            {items.map((task) => (
              <div
                key={task.id}
                ref={(el) => {
                  if (el) rowRefs.current.set(task.id, el);
                  else rowRefs.current.delete(task.id);
                }}
                className="relative"
              >
              <TodayRow>
                <TaskItem
                  type="today"
                  status={task.status}
                  title={task.title}
                  caption={todayCaption(task)}
                  favorite={task.isStarred}
                  color={`var(--${category.color})`}
                  onStatusClick={() => onStatusClick?.(task.id)}
                  onFavoriteToggle={() => onToggleStar?.(task.id)}
                />
              </TodayRow>
              </div>
            ))}
          </CategoryGroup>
        );
      })}
    </div>
  );
}

/**
 * Category Group: 인박스 일정을 끌어 놓을 수 있다 (PRD 5장: date = 투데이 날짜, category_id = 놓은 그룹).
 * 끌고 있는 일정이 이 그룹 위에 오면 맨 아래에 놓을 자리(Today Row Focused, + 아이콘)가 생긴다.
 */
function CategoryGroup({ categoryId, children }: { categoryId: string; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${TODAY_DROP_PREFIX}${categoryId}`,
    data: { kind: "today", categoryId } satisfies DropData,
  });
  const { active } = useDndContext();
  return (
    <section ref={setNodeRef} className="flex flex-col">
      {children}
      {active && isOver && <TodayRow variant="focused" />}
    </section>
  );
}
