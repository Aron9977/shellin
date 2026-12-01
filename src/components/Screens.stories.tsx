import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY, WEEK_START } from "@/data/sample";
import { Gnb } from "./Gnb";
import { TimeTable } from "./TimeTable";
import { TodayPanel } from "./TodayPanel";

/**
 * Figma: Home (126:82378) — GNB · Today Panel · Time Table을 가짜 데이터로 조립한 화면
 * 각 패널 스토리는 Figma Home 높이(944)에 맞춰 보여준다.
 */
const inbox = SAMPLE_TASKS.filter((t) => !t.date);
const todayTasks = SAMPLE_TASKS.filter((t) => t.date === TODAY);

const meta = {
  title: "Home",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  name: "Home",
  render: () => (
    <div className="-m-xl flex h-[var(--layout-home-height)] w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      <Gnb inbox={inbox} focusedIds={inbox[0] ? [inbox[0].id] : []} />
      <TodayPanel date={TODAY} today={TODAY} categories={CATEGORIES} tasks={todayTasks} />
      <TimeTable weekStart={WEEK_START} today={TODAY} categories={CATEGORIES} tasks={SAMPLE_TASKS} now={SAMPLE_NOW} />
    </div>
  ),
};
