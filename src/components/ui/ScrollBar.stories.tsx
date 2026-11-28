import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ScrollBar } from "./ScrollBar";

/** Figma: Scroll Bar (24:51608). Home에서 쓰는 Size=Small, Position=Center, Percent=75% | 50%만. */
const meta = {
  title: "Scroll Bar",
  component: ScrollBar,
  argTypes: {
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    percent: { name: "Percent", options: ["75%", "50%"], control: { type: "radio" } },
    position: { name: "Position", options: ["center"], control: { type: "radio", labels: { center: "Center" } } },
    className: { table: { disable: true } },
  },
  args: { size: "small", percent: "75%", position: "center" },
  render: (args) => (
    <div className="flex h-[calc(var(--layout-hour-height)*4)]">
      <ScrollBar {...args} />
    </div>
  ),
} satisfies Meta<typeof ScrollBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Percent75: Story = { name: "Percent=75%", args: { percent: "75%" } };
export const Percent50: Story = { name: "Percent=50%", args: { percent: "50%" } };
