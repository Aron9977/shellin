import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";

/** Figma: Icon Button (7:13410). Home에서 쓰는 Variant만 (Disable=False). */
const ICONS: IconName[] = ["sidebar", "plus", "chevron-left", "chevron-right", "arrow-up", "clock", "star-line"];

// icon은 Icon 컨트롤로 만든다
type Args = Omit<React.ComponentProps<typeof IconButton>, "icon"> & { iconName: IconName };

const meta = {
  title: "Icon Button",
  argTypes: {
    variant: {
      name: "Variant",
      options: ["assistive", "tertiary", "secondary", "floated"],
      control: {
        type: "radio",
        labels: { assistive: "Assistive", tertiary: "Tertiary", secondary: "Secondary", floated: "Floated" },
      },
    },
    iconName: { name: "Icon", options: ICONS, control: { type: "select" } },
    label: { name: "label (스크린리더)" },
  },
  args: { variant: "assistive", iconName: "sidebar", label: "아이콘 버튼" },
  render: ({ iconName, ...args }) => <IconButton {...args} icon={<Icon name={iconName} />} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Assistive: Story = { name: "Variant=Assistive", args: { variant: "assistive", iconName: "sidebar" } };
export const Tertiary: Story = { name: "Variant=Tertiary", args: { variant: "tertiary", iconName: "plus" } };
export const Secondary: Story = { name: "Variant=Secondary", args: { variant: "secondary", iconName: "chevron-left" } };
export const Floated: Story = { name: "Variant=Floated", args: { variant: "floated", iconName: "arrow-up" } };
