"use client";

import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Gnb } from "@/components/Gnb";
import { TaskItem } from "@/components/TaskItem";
import { Divider } from "@/components/ui/Divider";
import { ListCell } from "@/components/ui/ListCell";
import { cn } from "@/lib/cn";
import { applyDrop, pointerInside, type DragData, type DropData } from "@/lib/drag";
import { useTaskStore } from "@/lib/task-store";
import { useFeedbackDialog } from "@/lib/feedback";
import { ALL_STATUSES, allCategories, type CategoryFilter, type StatusFilter } from "@/lib/tasks";
import { findSection, SETTINGS_SECTIONS, type SettingsSectionId } from "./sections";

/**
 * 설정 화면 틀. 앱에서는 settings/layout.tsx가 주소(/settings/[section])와 연결해 쓰고,
 * Storybook에서는 주소 이동 없이 current·onSelectSection으로 항목을 바꾼다. 설정값은 1차라 화면 구성만(저장·실제 동작 없음).
 *   GNB 인박스는 홈과 같은 일정 데이터를 쓴다(입력·별·순서 바꾸기가 홈에도 반영).
 *   왼쪽 GNB: 아이콘 메뉴는 설정이 Active(캘린더를 누르면 홈). 컨트롤 탭에는 설정 항목 메뉴(계정·화면·카테고리…)
 *   오른쪽 패널: 고른 항목의 제목 + 그 항목의 설정. 패널 너비를 꽉 채운다
 * 항목마다 주소가 따로 있다(/settings/account 등). 설정이 늘면 sections.ts에 항목을 더한다.
 */
export function SettingsShell({
  current: currentId,
  onSelectSection,
  onGoHome,
  children,
}: {
  /** 지금 보고 있는 설정 항목 */
  current?: SettingsSectionId;
  /** 설정 메뉴를 눌렀을 때. 주면 링크 이동 대신 이걸 부른다 (Storybook) */
  onSelectSection?: (id: SettingsSectionId) => void;
  /** GNB 캘린더 아이콘 → 홈 */
  onGoHome?: () => void;
  children: ReactNode;
}) {
  const current = findSection(currentId);
  // 캘린더를 누르면 홈 화면이 뜨기 전에 아이콘 선택부터 옮긴다 (누른 즉시 반응)
  const [leaving, setLeaving] = useState(false);
  // GNB 인박스: 홈과 같은 일정 데이터(lib/task-store)를 쓴다. 여기서 적거나 별을 켜거나 순서를 바꾸면 홈에도 그대로 보인다
  const { tasks, setTasks, categories: CATEGORIES, today: TODAY, justAddedIds, addTask, toggleStar, revealedId } = useTaskStore();
  // GNB 편지 버튼: 개발자에게 메시지 보내기 (Feedback Dialog, 2026-12-16)
  const { openFeedback, feedbackDialog } = useFeedbackDialog();
  const inbox = tasks.filter((t) => !t.date);
  // 드래그: 이 화면에는 투데이·타임블록이 없어서 인박스 안 순서 바꾸기만 된다 (규칙은 홈과 같은 lib/drag applyDrop)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);
  const handleDragEnd = (event: DragEndEvent) => {
    setDragging(null);
    const drop = event.over?.data.current as DropData | undefined;
    const data = event.active.data.current as DragData | undefined;
    if (!drop || !data) return;
    setTasks((prev) => applyDrop(prev, data.task.id, drop, TODAY, { copy: false, from: data.from }));
  };
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const [filterOverrides, setCategoryFilter] = useState<CategoryFilter>({});
  const categoryFilter: CategoryFilter = { ...allCategories(CATEGORIES), ...filterOverrides };

  return (
    <main className="flex h-dvh min-h-[var(--layout-home-height)] min-w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      <DndContext
        id="settings"
        sensors={sensors}
        collisionDetection={pointerInside}
        autoScroll={{ threshold: { x: 0, y: 0.2 }, canScroll: (el) => el !== document.scrollingElement && el !== document.body }}
        onDragStart={(event) => setDragging((event.active.data.current as DragData | undefined) ?? null)}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        {feedbackDialog}
        <Gnb
          inbox={inbox}
          focusedIds={justAddedIds}
          revealId={revealedId}
          onAddTask={addTask}
          onToggleStar={toggleStar}
          onFeedback={openFeedback}
          enterTab="control"
          drawerDisable
          activeMenu={leaving ? "calendar" : "setting"}
          onMenuSelect={(menu) => {
            if (menu !== "calendar" || !onGoHome) return;
            setLeaving(true);
            onGoHome();
          }}
          controlPanel={<SettingsMenu current={current?.id} onSelect={onSelectSection} />}
          control={{
            today: TODAY,
            selectedDate: TODAY,
            tasks,
            categories: CATEGORIES,
            statusFilter,
            onStatusFilterChange: setStatusFilter,
            categoryFilter,
            onCategoryFilterChange: setCategoryFilter,
          }}
        />
        {/* 손에 들린 인박스 일정: Task Item Pressed (홈과 같다) */}
        <DragOverlay dropAnimation={null}>
          {dragging?.from === "inbox" && (
            <TaskItem
              type="inbox"
              interaction="pressed"
              title={dragging.task.title}
              caption={dragging.task.description}
              favorite={dragging.task.isStarred}
              className="cursor-grabbing"
            />
          )}
        </DragOverlay>
      </DndContext>
      {/* 오른쪽 패널: 타임 테이블(캘린더) 패널과 같은 틀 — 라운드 radius/2xl, Shadow/Xlarge, 모서리 테두리 빛,
          아래 페이드, 안쪽 흰 그림자. 헤더는 고정이고 내용만 스크롤된다. 내용은 패널 너비를 꽉 채운다(Fill) */}
      <section className="relative isolate flex min-w-0 flex-1 flex-col overflow-clip rounded-2xl bg-background-normal shadow-xlarge">
        {/* Header: 고른 항목의 제목 (타임 테이블 헤더와 같은 글자). 홈으로는 GNB 메뉴로 돌아간다 */}
        <header className="relative z-20 isolate flex items-center overflow-clip bg-background-normal px-lg py-sm">
          {/* 왼쪽 위·오른쪽 위 모서리 테두리 빛 (타임 테이블 Header > Gradient 1·2) */}
          <span aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-[var(--size-timetable-corner-tl-h)] w-[var(--size-timetable-corner-tl-w)] bg-[url(/assets/timetable-corner-top-left.svg)] bg-no-repeat" />
          <span aria-hidden className="pointer-events-none absolute top-0 right-0 -z-10 h-[var(--size-timetable-corner-tr-h)] w-[var(--size-timetable-corner-tr-w)] bg-[url(/assets/timetable-corner-top-right.svg)] bg-no-repeat" />
          <h1 className="px-xs typo-headline-medium text-label-strong">{current?.label ?? "설정"}</h1>
        </header>
        <Divider opacity={28} />
        <div className="relative min-h-0 flex-1">
          <div className="h-full overflow-y-auto px-md pt-md pb-[var(--size-timetable-bottom-fade-h)] [scrollbar-width:none]">
            {/* 항목을 바꾸면 내용이 space/2xs 아래에서 살짝 떠오르며 나타난다 (인박스 필터와 같은 시간·곡선) */}
            <div key={current?.id} className="animate-panel-enter">
              {children}
            </div>
          </div>
          {/* 아래 페이드: 투명 → background/normal (타임 테이블과 같다) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--size-timetable-bottom-fade-h)] bg-linear-to-b from-transparent to-background-normal" />
        </div>
        {/* 왼쪽 아래 모서리 테두리 빛 */}
        <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 z-20 h-[var(--size-timetable-corner-bl-h)] w-[var(--size-timetable-corner-bl-w)] bg-[url(/assets/timetable-corner-bottom-left.svg)] bg-no-repeat" />
        {/* 패널 안쪽 흰 그림자(10%, 흐림 2): 맨 위에 그려 네 변 모두 이어지게 (투데이·타임 테이블과 같다) */}
        <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]" />
      </section>
    </main>
  );
}

/**
 * GNB 컨트롤 탭의 설정 내용: Divider → 설정 항목 메뉴.
 * 홈 컨트롤 탭과 같은 틀(간격 space/md, Divider 28%). 메뉴 좌우 space/xs.
 * 항목은 List Cell 줄. 보고 있는 항목의 선택 배경(fill/alternative)은 하나만 두고
 * 항목을 바꾸면 Segmented Control처럼 그 자리로 미끄러진다
 */
function SettingsMenu({ current, onSelect }: { current?: string; onSelect?: (id: SettingsSectionId) => void }) {
  const index = SETTINGS_SECTIONS.findIndex((s) => s.id === current);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-md overflow-y-auto pb-xl [scrollbar-width:none]">
      <Divider opacity={28} />
      <nav aria-label="설정 항목" className="flex flex-col gap-xs px-xs">
        <div className="relative flex flex-col gap-2xs">
          {/* 선택 배경: List Cell 한 줄 높이(32)와 줄 간격(space/2xs)만큼 옮겨 간다 */}
          {index >= 0 && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-control-md rounded-md bg-fill-alternative transition-transform duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none"
              style={{ transform: `translateY(calc(${index} * (var(--size-control-md) + var(--space-2xs))))` }}
            />
          )}
          {SETTINGS_SECTIONS.map((s) => {
            const active = s.id === current;
            return (
              <Link
                key={s.id}
                href={`/settings/${s.id}`}
                aria-current={active ? "page" : undefined}
                className="relative rounded-md outline-none"
                onClick={(e) => {
                  if (!onSelect) return;
                  e.preventDefault();
                  onSelect(s.id);
                }}
              >
                <ListCell
                  label={s.label}
                  verticalAlign="center"
                  labelClassName={cn(
                    "typo-label-1-medium transition-colors duration-[var(--duration-segment)]",
                    active ? "text-label-strong" : "text-label-normal",
                  )}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
