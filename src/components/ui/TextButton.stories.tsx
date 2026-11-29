import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { TextButton } from "./TextButton";

/** Figma: Text Button (7:16087). Home에서 쓰는 Variant=Tertiary, Disable=False만. */
type Args = React.ComponentProps<typeof TextButton>;

const meta = {
  title: "Text Button",
  component: TextButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["tertiary"],
      control: { type: "radio", labels: { tertiary: "Tertiary" } },
    },
    children: { name: "Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingIcon: { name: "Trailing Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    iconClassName: { table: { disable: true } },
  },
  // Home 카테고리 헤더: Plus_Fill, 아이콘 투명도 52%
  args: { variant: "tertiary", children: "업무", trailingIcon: "plus-fill", iconClassName: "opacity-[var(--opacity-52)]" },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tertiary: Story = { name: "Variant=Tertiary" };
