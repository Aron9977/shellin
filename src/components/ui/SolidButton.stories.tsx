import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { SolidButton } from "./SolidButton";

/** Figma: Solid Button (7:14245). Home에서 쓰는 Variant=Assistive, Size=Small만. */
const meta = {
  title: "Solid Button",
  component: SolidButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["assistive"],
      control: { type: "radio", labels: { assistive: "Assistive" } },
    },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    disable: { name: "Disable", control: "boolean" },
    children: { name: "Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingIcon: { name: "Trailing Icon", options: [undefined, ...iconNames], control: { type: "select" } },
  },
  args: { variant: "assistive", size: "small", disable: false, children: "오늘" },
} satisfies Meta<typeof SolidButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Disable=False" };
export const Disabled: Story = { name: "Disable=True", args: { disable: true } };
