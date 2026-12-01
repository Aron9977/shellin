import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TimeCell } from "./TimeCell";

/** Figma: Time Cell (16:33253). State = Default | Highlighted | Guide, Weekend */
const meta = {
  title: "Time Cell",
  component: TimeCell,
  argTypes: {
    interactive: { name: "Interaction", control: "boolean" },
    edges: {
      name: "테두리 (보기용)",
      options: ["all", "end", "none"],
      control: { type: "radio", labels: { all: "네 변", end: "오른쪽·아래 (시간표)", none: "없음 (종일)" } },
    },
    state: {
      name: "State",
      options: ["default", "highlighted", "guide"],
      control: { type: "radio", labels: { default: "Default", highlighted: "Highlighted", guide: "Guide" } },
    },
    weekend: { name: "Weekend", control: "boolean" },
    size: {
      name: "행 (보기용)",
      options: ["hour", "all-day"],
      control: { type: "radio", labels: { hour: "1시간", "all-day": "종일" } },
    },
    className: { table: { disable: true } },
  },
  args: { state: "default", weekend: false, size: "hour" },
  render: (args) => (
    <div className="flex w-[calc(var(--layout-timetable-width)/7*2)]">
      <TimeCell {...args} />
      <TimeCell {...args} />
    </div>
  ),
} satisfies Meta<typeof TimeCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "State=Default" };
export const Highlighted: Story = { name: "State=Highlighted, Weekend=True", args: { state: "highlighted", weekend: true } };
export const Guide: Story = { name: "State=Guide", args: { state: "guide" } };
export const Weekend: Story = { name: "Weekend=True", args: { weekend: true } };
