import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { TaskList } from "./TaskList";
import { TodayPanel } from "./TodayPanel";

/** Figma: Today Panel. 보고 있는 날짜가 오늘이면 "오늘" 버튼이 Disable */
const todayTasks = SAMPLE_TASKS.filter((t) => t.date === TODAY);

const meta = {
  title: "Today Panel",
  component: TodayPanel,
  argTypes: {
    date: { name: "보고 있는 날짜", control: "text" },
    today: { name: "오늘", control: "text" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { date: TODAY, today: TODAY, categories: CATEGORIES, tasks: todayTasks },
  render: (args) => (
    <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
      <TodayPanel {...args} />
    </div>
  ),
} satisfies Meta<typeof TodayPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Today: Story = { name: "오늘" };
export const OtherDay: Story = { name: "다른 날 (오늘 버튼 켜짐)", args: { date: "2026-10-23", tasks: [] } };

/** Figma: Task List (Today Panel 안의 카테고리별 목록) */
export const TaskListOnly: Story = {
  name: "Task List",
  render: () => (
    <div className="w-today">
      <TaskList categories={CATEGORIES} tasks={todayTasks} />
    </div>
  ),
};
