import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ResourceButton } from "./ResourceButton";

/** Figma: Resource/Button (21:48539). Segmented Control의 Segment. Home에서 쓰는 Variant=Solid, Size=Small만. */
const meta = {
  title: "Resource/Button",
  component: ResourceButton,
  argTypes: {
    active: { name: "Active", control: "boolean" },
    variant: { name: "Variant", options: ["solid"], control: { type: "radio", labels: { solid: "Solid" } } },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    label: { name: "Label", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    divider: { name: "Divider", control: "boolean" },
    value: { table: { disable: true } },
  },
  args: { value: "segment", variant: "solid", size: "small", label: "인박스", active: true, divider: false },
  render: (args) => (
    <div className="flex w-[calc(var(--size-control-md)*2)] rounded-segment bg-fill-normal p-3xs">
      <ResourceButton {...args} />
    </div>
  ),
} satisfies Meta<typeof ResourceButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = { name: "Active=True, Variant=Solid, Size=Small" };
export const Inactive: Story = {
  name: "Active=False, Variant=Solid, Size=Small",
  args: { active: false, label: "컨트롤", divider: true },
};
