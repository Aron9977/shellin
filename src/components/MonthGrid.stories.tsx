import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다
import { useArgs, useState } from "storybook/preview-api";
import { DragHarness } from "../../.storybook/DragHarness";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { MonthGrid } from "./MonthGrid";

/**
 * Month Grid (2026-12-04, Figma에 아직 없음). 타임블록 월 뷰.
 * 날짜를 누르면 선택(칸 배경)이 옮겨 가고, 일정을 누르면 Task Detail, 우클릭하면 Task Menu
 * Default에서는 앱처럼 일정(Task Item Type=Month)을 끌어 다른 날짜 칸에 놓을 수 있다 (날짜만 바뀐다)
 */
const meta = {
  title: "Components/Month Grid",
  component: MonthGrid,
  argTypes: {
    month: { name: "달 (YYYY-MM)", control: "text" },
    today: { name: "오늘", control: "text" },
    selectedDate: { name: "투데이 날짜", control: "text" },
    tasks: { table: { disable: true } },
    categories: { table: { disable: true } },
    onSelectDate: { table: { disable: true } },
  },
  args: {
    month: TODAY.slice(0, 7),
    today: TODAY,
    selectedDate: TODAY,
    tasks: SAMPLE_TASKS.filter((t) => t.date),
    categories: CATEGORIES,
  },
} satisfies Meta<typeof MonthGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, update] = useArgs();
    // 옮긴 날짜가 남도록 일정을 스토리 안에 둔다
    const [tasks, setTasks] = useState(args.tasks);
    return (
      <DragHarness setTasks={setTasks} todayDate={args.selectedDate ?? args.today ?? TODAY}>
        <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
          <MonthGrid {...args} tasks={tasks} onSelectDate={(selectedDate) => update({ selectedDate })} />
        </div>
      </DragHarness>
    );
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid>
      <VariantCell label="Month Grid (variant 없음)">
        <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
          <MonthGrid
            month={TODAY.slice(0, 7)}
            today={TODAY}
            selectedDate={TODAY}
            tasks={SAMPLE_TASKS.filter((t) => t.date)}
            categories={CATEGORIES}
            onSelectDate={() => {}}
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
