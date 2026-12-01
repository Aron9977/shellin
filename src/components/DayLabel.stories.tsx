import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DayLabel } from "./DayLabel";

/**
 * Figma: Day Label (16:39440). State = Default | Active / 컴포넌트 속성: Today, Date, Day
 * Active(회색 박스) = 투데이가 보는 날짜, Today = "오늘" 배지. 시간표에서는 누르면 투데이가 그 날짜로 옮겨 간다
 */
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
    onClick: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { state: "default", today: false, date: "12", day: "화" },
} satisfies Meta<typeof DayLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "State=Default" };
export const Active: Story = { name: "State=Active, Today=True", args: { state: "active", today: true } };
export const ActiveNotToday: Story = { name: "State=Active, Today=False", args: { state: "active" } };
export const TodayOnly: Story = { name: "State=Default, Today=True", args: { today: true } };
