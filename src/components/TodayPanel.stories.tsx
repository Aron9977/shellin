import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { useArgs } from "storybook/preview-api";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { addDays } from "@/lib/schedule";
import { NEXT_STATUS } from "@/lib/tasks";
import { TaskList } from "./TaskList";
import { TodayPanel } from "./TodayPanel";

/**
 * Figma: Today Panel (24:52563). Scroll = True | False. 보고 있는 날짜가 오늘이면 "오늘" 버튼이 Disable
 * 스토리에서도 앱처럼 동작한다:
 *   - 체크박스: 미완료 → 진행중 → 완료 → 미완료. 완료한 일정은 카테고리 아래로 부드럽게 내려간다
 *   - 별: 중요 표시 켜고 끄기
 *   - 이전/다음/오늘로 날짜 이동
 *   - 목록을 내리면 Scroll=True: 헤더 아래 Shadow, 헤더 선 그라데이션, 헤더 빛(16→52%), 스크롤 바
 */
const meta = {
  title: "Today Panel",
  component: TodayPanel,
  argTypes: {
    date: { name: "보고 있는 날짜", control: "text" },
    today: { name: "오늘", control: "text" },
    scroll: {
      name: "Scroll",
      options: [undefined, false, true],
      control: { type: "radio", labels: { undefined: "자동 (목록 스크롤)", false: "False", true: "True" } },
    },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onPrev: { table: { disable: true } },
    onNext: { table: { disable: true } },
    onToday: { table: { disable: true } },
    onStatusClick: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { date: TODAY, today: TODAY, categories: CATEGORIES, tasks: [] },
  render: function Render(args) {
    const [{ date }, updateArgs] = useArgs<typeof args>();
    const [tasks, setTasks] = useState(SAMPLE_TASKS);
    const update = (id: string, change: (t: (typeof tasks)[number]) => Partial<(typeof tasks)[number]>) =>
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...change(t) } : t)));
    return (
      <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
        <TodayPanel
          {...args}
          tasks={tasks.filter((t) => t.date === date)}
          onPrev={() => updateArgs({ date: addDays(date, -1) })}
          onNext={() => updateArgs({ date: addDays(date, 1) })}
          onToday={() => updateArgs({ date: args.today })}
          onStatusClick={(id) => update(id, (t) => ({ status: NEXT_STATUS[t.status] }))}
          onToggleStar={(id) => update(id, (t) => ({ isStarred: !t.isStarred }))}
        />
      </div>
    );
  },
} satisfies Meta<typeof TodayPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Today: Story = { name: "오늘 (자동 Scroll)" };
export const ScrollFalse: Story = { name: "Scroll=False", args: { scroll: false } };
export const ScrollTrue: Story = { name: "Scroll=True", args: { scroll: true } };
export const OtherDay: Story = { name: "다른 날 (오늘 버튼 켜짐)", args: { date: "2026-10-23" } };

/** Figma: Task List (Today Panel 안의 카테고리별 목록) */
export const TaskListOnly: Story = {
  name: "Task List",
  render: () => (
    <div className="w-today">
      <TaskList categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
    </div>
  ),
};
