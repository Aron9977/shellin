import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { NEXT_STATUS } from "@/lib/tasks";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TaskList } from "./TaskList";

/** Figma: Task List (Today Panel 안의 카테고리별 목록). variant 속성 없음. Default에서 체크박스와 별이 앱처럼 동작한다 (드래그·날짜 이동은 Today Panel Default) */
const meta = {
  title: "Compositions/Today Panel/Resource/Task List",
  component: TaskList,
  argTypes: {
    date: { name: "날짜", control: "text" },
    today: { name: "오늘 (마감기한 D-day 계산)", control: "text" },
    addCategory: { name: "Add Category (새 카테고리 추가 버튼)", control: "boolean" },
    onAddCategory: { table: { disable: true } },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onStatusClick: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
  },
  args: { date: TODAY, today: TODAY, addCategory: false, categories: CATEGORIES, tasks: SAMPLE_TASKS.filter((t) => t.date === TODAY) },
  render: (args) => (
    <div className="w-today">
      <TaskList {...args} />
    </div>
  ),
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 안에 품은 Today Row > Task Item이 앱처럼 동작한다: 체크박스를 누르면 상태가 바뀌고(완료는 맨 아래로), 별을 누르면 켜지고 꺼진다 */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [tasks, setTasks] = useState(args.tasks);
    const update = (id: string, change: (t: (typeof tasks)[number]) => Partial<(typeof tasks)[number]>) =>
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...change(t) } : t)));
    return (
      <div className="w-today">
        <TaskList
          {...args}
          tasks={tasks}
          onStatusClick={(id) => update(id, (t) => ({ status: NEXT_STATUS[t.status] }))}
          onToggleStar={(id) => update(id, (t) => ({ isStarred: !t.isStarred }))}
        />
      </div>
    );
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid>
      <VariantCell label="Add Category=False">
        <div className="w-today">
          <TaskList date={TODAY} today={TODAY} categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
        </div>
      </VariantCell>
      <VariantCell label="Add Category=True (직접 더한 카테고리가 없을 때)">
        <div className="w-today">
          <TaskList date={TODAY} today={TODAY} addCategory categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
