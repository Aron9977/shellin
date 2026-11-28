import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NumberBadge } from "./NumberBadge";

/** Figma: Number Badge (7:24372). variant 속성 없음. */
const meta = {
  title: "Number Badge",
  component: NumberBadge,
  argTypes: {
    children: { name: "Text", control: "text" },
    filled: { name: "Fill (Day Label 안에서는 끔)", control: "boolean" },
    radius: {
      name: "Radius",
      options: ["md", "day-badge"],
      control: { type: "radio", labels: { md: "radius/md", "day-badge": "6 (Day Label Active)" } },
    },
    className: { table: { disable: true } },
  },
  args: { children: "26", filled: true, radius: "md" },
} satisfies Meta<typeof NumberBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Number Badge" };
/** Day Label 안의 "오늘" (Home 인스턴스: 배경 숨김) */
export const InDayLabel: Story = {
  name: "Day Label 안 (배경 숨김)",
  args: { children: "오늘", filled: false },
};
