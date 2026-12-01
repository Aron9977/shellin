import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { GnbMenu } from "./GnbMenu";

/** Figma: GNB Menu (271:89724). Icon은 Icon Button의 아이콘 (등록된 아이콘 이름) */
const meta = {
  title: "GNB Menu",
  component: GnbMenu,
  argTypes: {
    active: { name: "Active", control: { type: "radio", labels: { true: "True", false: "False" } }, options: [true, false] },
    icon: { name: "Icon", options: iconNames, control: { type: "select" } },
    label: { name: "label (스크린리더)" },
  },
  args: { active: true, icon: "calendar", label: "캘린더" },
} satisfies Meta<typeof GnbMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveTrue: Story = { name: "Active=True", args: { active: true } };
export const ActiveFalse: Story = { name: "Active=False", args: { active: false } };
