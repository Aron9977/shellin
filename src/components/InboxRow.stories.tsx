import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InboxRow } from "./InboxRow";
import { TaskItem } from "./TaskItem";

/** Figma: Inbox Row (58:98630). Variant = Default | Focused | Empty | Drop Target */
type Args = React.ComponentProps<typeof InboxRow> & { title: string };

const meta = {
  title: "Inbox Row",
  component: InboxRow,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "focused", "empty", "drop-target"],
      control: {
        type: "radio",
        labels: { default: "Default", focused: "Focused", empty: "Empty", "drop-target": "Drop Target" },
      },
    },
    title: { name: "Task Item name", control: "text" },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { variant: "default", title: "DS 2차 기획안 제출" },
  render: ({ title, ...args }) => (
    <div className="w-today">
      <InboxRow {...args}>
        <TaskItem type="inbox" title={title} />
      </InboxRow>
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Variant=Default" };
export const Focused: Story = { name: "Variant=Focused", args: { variant: "focused" } };
export const Empty: Story = { name: "Variant=Empty", args: { variant: "empty" } };
export const DropTarget: Story = { name: "Variant=Drop Target", args: { variant: "drop-target" } };
