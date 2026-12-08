import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TaskList } from "./TaskList";

/** Figma: Task List (Today Panel 안의 카테고리별 목록). variant 속성 없음. 동작은 Today Panel Default에서 본다 */
const meta = {
  title: "Compositions/Task List",
  component: TaskList,
  argTypes: {
    date: { name: "날짜", control: "text" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onAddClick: { table: { disable: true } },
    onStatusClick: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
  },
  args: { date: TODAY, categories: CATEGORIES, tasks: SAMPLE_TASKS.filter((t) => t.date === TODAY) },
  render: (args) => (
    <div className="w-today">
      <TaskList {...args} />
    </div>
  ),
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid>
      <VariantCell label="Task List (variant 없음)">
        <div className="w-today">
          <TaskList date={TODAY} categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
