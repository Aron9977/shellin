import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs, useState } from "storybook/preview-api";
import { DragHarness } from "../../.storybook/DragHarness";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { shiftView, viewStart, type TimelineView } from "@/lib/schedule";
import { TimeTable } from "./TimeTable";

/**
 * Time Table의 View (2026-12-04): 3 Days | 5 Days | Week | Month
 * (Figma Variants=7Days 스토리는 "Time Table"에 그대로 있다. 이 파일은 보기 variant만)
 * 헤더의 보기 Select와 캘린더 버튼(Period Picker)으로 바꾸고, 이전·다음은 보기 길이만큼 옮긴다
 */
const meta = {
  title: "Time Table (View)",
  component: TimeTable,
  argTypes: {
    view: {
      name: "View",
      options: ["3day", "5day", "week", "month"],
      control: { type: "radio", labels: { "3day": "3 Days", "5day": "5 Days", week: "Week", month: "Month" } },
    },
    weekStart: { name: "기간 첫날", control: "text" },
    selectedDate: { name: "투데이 날짜", control: "text" },
    today: { table: { disable: true } },
    now: { table: { disable: true } },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onViewChange: { table: { disable: true } },
    onPickDate: { table: { disable: true } },
    onPrevWeek: { table: { disable: true } },
    onNextWeek: { table: { disable: true } },
    onToday: { table: { disable: true } },
    onSelectDate: { table: { disable: true } },
    onResizeTask: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    view: "week",
    weekStart: viewStart("week", TODAY),
    selectedDate: TODAY,
    today: TODAY,
    now: SAMPLE_NOW,
    categories: CATEGORIES,
    tasks: SAMPLE_TASKS,
  },
  render: function Render(args) {
    const [, update] = useArgs();
    const view = (args.view ?? "week") as TimelineView;
    const pick = (date: string) => update({ selectedDate: date, weekStart: viewStart(view, date) });
    // 옮기기·길이 조절이 남도록 일정을 스토리 안에 둔다
    const [tasks, setTasks] = useState(args.tasks);
    return (
      <DragHarness setTasks={setTasks} todayDate={args.selectedDate ?? args.today}>
        <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
          <TimeTable
            {...args}
            tasks={tasks}
            onResizeTask={(id, endTime) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, endTime } : t)))}
            onViewChange={(v) => update({ view: v, weekStart: viewStart(v, args.selectedDate ?? TODAY) })}
            onPickDate={pick}
            onSelectDate={pick}
            onPrevWeek={() => update({ weekStart: shiftView(view, args.weekStart, -1) })}
            onNextWeek={() => update({ weekStart: shiftView(view, args.weekStart, 1) })}
            onToday={() => update({ weekStart: viewStart(view, TODAY) })}
          />
        </div>
      </DragHarness>
    );
  },
} satisfies Meta<typeof TimeTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeDays: Story = { name: "View=3 Days", args: { view: "3day", weekStart: viewStart("3day", TODAY) } };
export const FiveDays: Story = { name: "View=5 Days", args: { view: "5day", weekStart: viewStart("5day", TODAY) } };
export const Week: Story = { name: "View=Week" };
export const Month: Story = { name: "View=Month", args: { view: "month", weekStart: viewStart("month", TODAY) } };
