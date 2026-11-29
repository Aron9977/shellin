import type { Meta, StoryObj } from "@storybook/nextjs-vite";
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

export const Default: Story = { name: "Variant=Default" };
export const Focused: Story = { name: "Variant=Focused", args: { variant: "focused" } };
export const Empty: Story = { name: "Variant=Empty", args: { variant: "empty" } };
