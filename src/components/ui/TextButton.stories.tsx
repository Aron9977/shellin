import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Icon } from "./Icon";
import { TextButton } from "./TextButton";

/** Figma: Text Button (7:16087). Home에서 쓰는 Variant=Tertiary, Disable=False만. */
type Args = React.ComponentProps<typeof TextButton> & { showTrailingIcon: boolean };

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
    showTrailingIcon: { name: "Trailing Icon", control: "boolean" },
    leadingIcon: { table: { disable: true } },
    trailingIcon: { table: { disable: true } },
  },
  args: { variant: "tertiary", children: "업무", showTrailingIcon: true },
  render: ({ showTrailingIcon, ...args }) => (
    <TextButton {...args} trailingIcon={showTrailingIcon ? <Icon name="text-button-trailing" /> : undefined} />
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tertiary: Story = { name: "Variant=Tertiary" };
