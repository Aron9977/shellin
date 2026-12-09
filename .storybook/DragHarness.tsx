import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { TaskItem } from "@/components/TaskItem";
import { CATEGORIES, type Task } from "@/data/sample";
import { applyDrop, endCopyDrag, isCopyHeld, pointerInside, startCopyDrag, type DragData, type DropData } from "@/lib/drag";
import { todayCaption } from "@/lib/schedule";

/**
 * 스토리용 드래그 틀. 앱(src/app/page.tsx)과 같은 규칙으로 놓는다 (lib/drag applyDrop, pointerInside).
 * 끌려가는 조각(DragOverlay)은 body에 그린다: Docs 페이지는 스토리를 transform 틀로 감싸서, 그 안에 두면 화면 기준 위치(fixed)가 틀 기준이 돼 손에서 떨어져 보인다.
 * 패널 하나만 보는 스토리(GNB, Today Panel, Timeblock Panel, Time Table, Month Grid)에서도 끌어 옮기기·순서 바꾸기·복사(Option/Alt)가 된다.
 */
export function DragHarness({
  setTasks,
  todayDate,
  children,
}: {
  setTasks: Dispatch<SetStateAction<Task[]>>;
  /** 투데이에 놓을 때 들어갈 날짜 */
  todayDate: string;
  children: ReactNode;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);
  const category = CATEGORIES.find((c) => c.id === dragging?.task.categoryId);
  const color = category && `var(--${category.color})`;

  const handleDragEnd = (event: DragEndEvent) => {
    setDragging(null);
    const copyHeld = isCopyHeld();
    endCopyDrag();
    const drop = event.over?.data.current as DropData | undefined;
    const data = event.active.data.current as DragData | undefined;
    if (!drop || !data) return;
    const copy = (data.from === "today" || data.from === "timeblock" || data.from === "month") && copyHeld;
    setTasks((prev) => applyDrop(prev, data.task.id, drop, todayDate, { copy, from: data.from }));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerInside}
      autoScroll={{ threshold: { x: 0, y: 0.2 }, canScroll: (el) => el !== document.scrollingElement && el !== document.body }}
      onDragStart={(event) => {
        startCopyDrag();
        setDragging((event.active.data.current as DragData | undefined) ?? null);
      }}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        endCopyDrag();
        setDragging(null);
      }}
    >
      {children}
      {createPortal(
      <DragOverlay dropAnimation={null}>
        {dragging && (
          <TaskItem
            type={dragging.from === "month" ? "today" : dragging.from}
            interaction="pressed"
            status={dragging.task.status}
            title={dragging.task.title}
            caption={
              dragging.from === "timeblock"
                ? `${dragging.task.startTime}–${dragging.task.endTime}`
                : dragging.from === "today"
                  ? todayCaption(dragging.task)
                  : dragging.task.description
            }
            favorite={dragging.task.isStarred}
            color={color}
          />
        )}
      </DragOverlay>,
      document.body,
      )}
    </DndContext>
  );
}
