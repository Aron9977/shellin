import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Divider } from "./Divider";

/** Figma: Divider/Divider (21:48395). Variant=Normal, Vertical=True | False. */
const meta = {
  title: "Divider",
  component: Divider,
  argTypes: {
    vertical: { name: "Vertical", control: "boolean" },
    className: { table: { disable: true } },
  },
  args: { vertical: false },
  render: (args) => (
    <div className={args.vertical ? "flex h-control-xl" : "w-today"}>
      <Divider {...args} />
    </div>
  ),
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = { name: "Vertical=False" };
export const Vertical: Story = { name: "Vertical=True", args: { vertical: true } };
