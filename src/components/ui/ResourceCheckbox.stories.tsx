import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ResourceCheckbox } from "./ResourceCheckbox";

/** Figma: Resource/Check box (7:25112). Size · State · Tight · Disable */
const COLORS = {
  "primary/normal": "var(--primary-normal)",
  "denotives/violet": "var(--denotives-violet)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "denotives/yellow": "var(--denotives-yellow)",
  "status/negative": "var(--status-negative)",
};

const meta = {
  title: "Resource/Check box",
  component: ResourceCheckbox,
  argTypes: {
    size: { name: "Size", options: ["small", "medium"], control: { type: "radio", labels: { small: "Small", medium: "Medium" } } },
    state: {
      name: "State",
      options: ["unchecked", "checked", "in-progress"],
      control: { type: "radio", labels: { unchecked: "Unchecked", checked: "Checked", "in-progress": "In Progress" } },
    },
    tight: { name: "Tight", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    color: {
      name: "Color (Checked 채움, 시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
    label: { name: "label (스크린리더)" },
  },
  args: { size: "small", state: "unchecked", tight: true, disable: false, color: "var(--primary-normal)", label: "상태 바꾸기" },
} satisfies Meta<typeof ResourceCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = { name: "Size=Small, State=Unchecked, Tight=True" };
export const Checked: Story = { name: "Size=Small, State=Checked, Tight=True", args: { state: "checked" } };
export const InProgress: Story = { name: "Size=Small, State=In Progress, Tight=True", args: { state: "in-progress" } };
export const Medium: Story = { name: "Size=Medium, State=Checked, Tight=False", args: { size: "medium", state: "checked", tight: false } };
export const Disable: Story = { name: "Size=Small, State=Checked, Disable=True", args: { state: "checked", disable: true } };
