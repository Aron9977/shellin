import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Checkbox } from "./Checkbox";

/** Figma: Resource/Check box (7:25112). Home에서 쓰는 Size=Small, Tight=True, Disable=False만. */
const COLORS = {
  "primary/normal": "var(--primary-normal)",
  "denotives/violet": "var(--denotives-violet)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "denotives/yellow": "var(--denotives-yellow)",
  "denotives/orange": "var(--denotives-orange)",
};

const meta = {
  title: "Check box",
  component: Checkbox,
  argTypes: {
    state: {
      name: "State",
      options: ["unchecked", "checked", "in-progress"],
      control: {
        type: "radio",
        labels: { unchecked: "Unchecked", checked: "Checked", "in-progress": "In Progress" },
      },
    },
    color: {
      name: "Color (Checked 채움, 시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
    label: { name: "label (스크린리더)" },
  },
  args: { state: "unchecked", color: "var(--primary-normal)", label: "상태 바꾸기" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = { name: "State=Unchecked" };
export const Checked: Story = { name: "State=Checked", args: { state: "checked" } };
export const InProgress: Story = { name: "State=In Progress", args: { state: "in-progress" } };
