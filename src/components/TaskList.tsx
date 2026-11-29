"use client";

import type { Category, Task } from "@/data/sample";
import { todayCaption } from "@/lib/schedule";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";
import { Icon } from "./ui/Icon";
import { TextButton } from "./ui/TextButton";

/**
 * Task List (Figma: Task List, Today Panel 안)
 * 카테고리별 Category Group: Header(Text Button Tertiary "업무 ⊕") + Today Row들
 *   안쪽 space/md(위아래)·space/xs(좌우), 그룹 사이 space/xs
 *   Header 안쪽 space/2xs (오른쪽 0)
 */
type TaskListProps = {
  categories: Category[];
  tasks: Task[];
  /** 카테고리 이름 옆 +: 그 카테고리에 일정 추가 (PRD 5장) */
  onAddClick?: (categoryId: string) => void;
};

export function TaskList({ categories, tasks, onAddClick }: TaskListProps) {
  return (
    <div className="flex flex-col gap-xs px-xs py-md">
      {categories.map((category) => {
        const items = tasks.filter((t) => t.categoryId === category.id);
        return (
          <section key={category.id} className="flex flex-col">
            <header className="flex py-2xs pl-2xs">
              <TextButton
                trailingIcon={<Icon name="text-button-trailing" />}
                onClick={() => onAddClick?.(category.id)}
                aria-label={`${category.name}에 일정 추가`}
              >
                {category.name}
              </TextButton>
            </header>
            {items.map((task) => (
              <TodayRow key={task.id}>
                <TaskItem
                  type="today"
                  status={task.status}
                  title={task.title}
                  caption={todayCaption(task)}
                  favorite={task.isStarred}
                  color={`var(--${category.color})`}
                />
              </TodayRow>
            ))}
          </section>
        );
      })}
    </div>
  );
}
