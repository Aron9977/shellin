import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarDay } from "./CalendarDay";

/** Figma: Calendar Day (21:43373). State = Default | Selected | Disable | Focus (오늘) */
const meta = {
  title: "Calendar Day",
  component: CalendarDay,
  argTypes: {
    state: {
      name: "State",
      options: ["default", "selected", "disable", "focus"],
      control: { type: "radio", labels: { default: "Default", selected: "Selected", disable: "Disable", focus: "Focus" } },
    },
    day: { name: "Date", control: { type: "number", min: 1, max: 31 } },
  },
  args: { state: "default", day: 22 },
  render: (args) => (
    <div className="flex w-control-md justify-center py-2xs">
      <CalendarDay {...args} />
    </div>
  ),
} satisfies Meta<typeof CalendarDay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "State=Default" };
export const Selected: Story = { name: "State=Selected", args: { state: "selected" } };
export const Focus: Story = { name: "State=Focus", args: { state: "focus" } };
export const Disable: Story = { name: "State=Disable", args: { state: "disable", day: 28 } };
