"use client";

import { useEffect, useRef, useState } from "react";
import { Gnb } from "@/components/Gnb";
import { TimeTable } from "@/components/TimeTable";
import { TodayPanel } from "@/components/TodayPanel";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { addDays, weekStartOf } from "@/lib/schedule";
import {
  ALL_STATUSES,
  allCategories,
  createInboxTask,
  NEXT_STATUS,
  passesFilters,
  type CategoryFilter,
  type StatusFilter,
  type TaskDraft,
} from "@/lib/tasks";

/** 타임블록이 한 번에 보여 주는 일수. 지금은 7일 뷰만 있다 (PRD 2장) */
const TIMELINE_DAYS = 7;

/** 방금 추가한 일정을 강조하는 시간 (ms). 지나면 흐려지며 사라진다 */
const FOCUS_DURATION = 600;

/**
 * Home (Figma: Home 126:82378)
 * GNB · Today Panel · Time Table을 space/xs 간격으로 나란히 놓는다. 배경 background/alternative
 * 일정은 여기 한 곳(tasks)에 두고, 세 영역은 값으로 걸러 보여 준다 (PRD 4장). 바꾸면 세 영역에 바로 반영된다.
 * 3단계: 아직 저장하지 않는다. 가짜 데이터로 시작하고, 4단계에서 Supabase로 바꾼다.
 */
export default function Home() {
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  // 방금 추가한 일정들. 일정마다 FOCUS_DURATION 동안 Focused로 강조하고 흐려지며 사라진다.
  // 연달아 추가해도 앞 일정의 강조를 끊지 않는다 (일정마다 타이머가 따로 돈다)
  const [justAddedIds, setJustAddedIds] = useState<string[]>([]);
  const focusTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = focusTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  // 투데이가 보고 있는 날짜. 미니 캘린더·투데이 헤더(이전/다음/오늘)로 바꾸고, 타임블록은 그 날짜가 든 주를 보여 준다 (PRD 5장)
  const [selectedDate, setDate] = useState(TODAY);
  // 타임블록이 보여 주는 기간: 시작일 + TIMELINE_DAYS일. 투데이 날짜와 따로 움직일 수 있다 (타임블록의 이전/다음 주)
  // 기본: 투데이 날짜를 바꾸면 타임블록도 그 날짜가 든 주로 따라간다
  const [timelineStart, setTimelineStart] = useState(() => weekStartOf(TODAY));
  const setSelectedDate = (next: string | ((date: string) => string)) => {
    const date = typeof next === "function" ? next(selectedDate) : next;
    setDate(date);
    setTimelineStart(weekStartOf(date));
  };
  // 컨트롤 탭 필터: 켜진 상태·카테고리의 일정만 투데이와 타임블록에 보인다 (인박스는 거르지 않는다)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => allCategories(CATEGORIES));

  const inbox = tasks.filter((t) => !t.date);
  const scheduled = tasks.filter((t) => t.date && passesFilters(t, statusFilter, categoryFilter));
  const dayTasks = scheduled.filter((t) => t.date === selectedDate);
  const visibleCategories = CATEGORIES.filter((c) => categoryFilter[c.id] !== false);

  // 새 일정은 인박스 맨 위에 온다 (PRD 5장)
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
  // 별: 중요 표시(is_starred) 켜고 끄기. 같은 일정이 보이는 세 영역에 바로 반영된다
  const toggleStar = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, isStarred: !t.isStarred } : t)));
  // 체크박스: 미완료 → 진행중 → 완료 → 미완료 (PRD 5장)
  const cycleStatus = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: NEXT_STATUS[t.status] } : t)));

  return (
    <main className="flex h-dvh min-h-[var(--layout-home-height)] min-w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      <Gnb
        inbox={inbox}
        focusedIds={justAddedIds}
        onAddTask={addTask}
        onToggleStar={toggleStar}
        control={{
          today: TODAY,
          selectedDate,
          onSelectDate: setSelectedDate,
          timelineStart,
          timelineDays: TIMELINE_DAYS,
          tasks,
          categories: CATEGORIES,
          statusFilter,
          onStatusFilterChange: setStatusFilter,
          categoryFilter,
          onCategoryFilterChange: setCategoryFilter,
        }}
      />
      <TodayPanel
        date={selectedDate}
        today={TODAY}
        categories={visibleCategories}
        tasks={dayTasks}
        onPrev={() => setSelectedDate((d) => addDays(d, -1))}
        onNext={() => setSelectedDate((d) => addDays(d, 1))}
        onToday={() => setSelectedDate(TODAY)}
        onStatusClick={cycleStatus}
        onToggleStar={toggleStar}
      />
      <TimeTable
        weekStart={timelineStart}
        today={TODAY}
        categories={CATEGORIES}
        tasks={scheduled}
        now={SAMPLE_NOW}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onToday={() => setTimelineStart(weekStartOf(TODAY))}
        onPrevWeek={() => setTimelineStart((d) => addDays(d, -TIMELINE_DAYS))}
        onNextWeek={() => setTimelineStart((d) => addDays(d, TIMELINE_DAYS))}
      />
    </main>
  );
}
