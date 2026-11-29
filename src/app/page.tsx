import { Gnb } from "@/components/Gnb";
import { TimeTable } from "@/components/TimeTable";
import { TodayPanel } from "@/components/TodayPanel";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY, WEEK_START } from "@/data/sample";

/**
 * Home (Figma: Home 126:82378)
 * GNB · Today Panel · Time Table을 space/xs 간격으로 나란히 놓는다. 배경 background/alternative
 * 2단계(정적 화면): 가짜 데이터로 조립한다. 동작과 저장은 3~5단계에서 붙인다.
 */
export default function Home() {
  const inbox = SAMPLE_TASKS.filter((t) => !t.date);
  const todayTasks = SAMPLE_TASKS.filter((t) => t.date === TODAY);

  return (
    <main className="flex h-dvh min-h-[var(--layout-home-height)] min-w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      <Gnb inbox={inbox} focusedId={inbox[0]?.id} />
      <TodayPanel date={TODAY} today={TODAY} categories={CATEGORIES} tasks={todayTasks} />
      <TimeTable
        weekStart={WEEK_START}
        today={TODAY}
        categories={CATEGORIES}
        tasks={SAMPLE_TASKS}
        now={SAMPLE_NOW}
      />
    </main>
  );
}
