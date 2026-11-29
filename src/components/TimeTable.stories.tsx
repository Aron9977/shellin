import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY, WEEK_START } from "@/data/sample";
import { TimeTable } from "./TimeTable";

/** Figma: Time Table (7일 뷰). 현재 시각 선은 Figma와 같게 17:36으로 고정했다. 비우면 실제 시각 */
const meta = {
  title: "Time Table",
  component: TimeTable,
  argTypes: {
    weekStart: { name: "주 시작(월)", control: "text" },
    today: { name: "오늘", control: "text" },
    now: { name: "현재 시각 (HH:MM)", control: "text" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { weekStart: WEEK_START, today: TODAY, now: SAMPLE_NOW, categories: CATEGORIES, tasks: SAMPLE_TASKS },
  render: (args) => (
    <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
      <TimeTable {...args} />
    </div>
  ),
} satisfies Meta<typeof TimeTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = { name: "7일" };
export const OtherWeek: Story = { name: "오늘이 없는 주", args: { weekStart: "2026-10-26", now: "09:00" } };
