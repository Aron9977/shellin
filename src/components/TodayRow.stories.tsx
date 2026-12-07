import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";

/** Figma: Today Row (42:79644). Variant = Default | Focused | Empty (Focused는 Figma에서 놓을 자리 모양) */
type Args = React.ComponentProps<typeof TodayRow> & { title: string };

const meta = {
  title: "Today Row",
  component: TodayRow,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "focused", "empty"],
      control: { type: "radio", labels: { default: "Default", focused: "Focused", empty: "Empty" } },
    },
    title: { name: "Task Item name", control: "text" },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { variant: "default", title: "팀 주간 디자인 리뷰 준비" },
  render: ({ title, ...args }) => (
    <div className="w-today">
      <TodayRow {...args}>
        <TaskItem type="today" title={title} />
      </TodayRow>
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const VARIANTS = [
  ["default", "Default"],
  ["focused", "Focused"],
  ["empty", "Empty"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {VARIANTS.map(([variant, name]) => (
        <VariantCell key={variant} label={`Variant=${name}`}>
          <div className="w-today">
            <TodayRow variant={variant}>
              <TaskItem type="today" title="팀 주간 디자인 리뷰 준비" />
            </TodayRow>
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
