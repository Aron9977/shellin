import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { IconButton } from "./IconButton";

/** Figma: Icon Button (7:13410). Home에서 쓰는 Variant만 (Disable=False). Icon은 등록된 아이콘 이름 */
const meta = {
  title: "Icon Button",
  component: IconButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["primary", "assistive", "tertiary", "secondary", "floated"],
      control: {
        type: "radio",
        labels: { primary: "Primary", assistive: "Assistive", tertiary: "Tertiary", secondary: "Secondary", floated: "Floated" },
      },
    },
    icon: { name: "Icon", options: iconNames, control: { type: "select" } },
    iconClassName: { table: { disable: true } },
    label: { name: "label (스크린리더)" },
  },
  args: { variant: "assistive", icon: "drawer", label: "아이콘 버튼" },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { name: "Variant=Primary", args: { variant: "primary", icon: "calendar" } };
export const Assistive: Story = { name: "Variant=Assistive", args: { variant: "assistive", icon: "drawer" } };
export const Tertiary: Story = { name: "Variant=Tertiary", args: { variant: "tertiary", icon: "calendar" } };
export const Secondary: Story = { name: "Variant=Secondary", args: { variant: "secondary", icon: "arrows-left" } };
export const Floated: Story = { name: "Variant=Floated", args: { variant: "floated", icon: "arrow-up" } };
