import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DayLabel } from "./DayLabel";

/** Figma: Day Label (16:39440). State = Default | Active / 컴포넌트 속성: Today, Date, Day */
const meta = {
  title: "Day Label",
  component: DayLabel,
  argTypes: {
    state: {
      name: "State",
      options: ["default", "active"],
      control: { type: "radio", labels: { default: "Default", active: "Active" } },
    },
    today: { name: "Today", control: "boolean" },
    date: { name: "Date", control: "text" },
    day: { name: "Day", control: "text" },
    className: { table: { disable: true } },
  },
  args: { state: "default", today: false, date: "12", day: "화" },
} satisfies Meta<typeof DayLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "State=Default" };
export const Active: Story = { name: "State=Active, Today=True", args: { state: "active", today: true } };
