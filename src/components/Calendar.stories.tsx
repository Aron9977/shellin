import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { TODAY } from "@/data/sample";
import { Calendar } from "./Calendar";

/**
 * Figma: Calendar (57:95669). Variant = Default
 * 날짜를 누르면 선택이 옮겨 가고, 위·아래 화살표로 달을 넘긴다. 다른 달 날짜를 누르면 그 달로 넘어간다.
 */
const meta = {
  title: "Calendar",
  component: Calendar,
  argTypes: {
    selected: { name: "선택한 날짜", control: "text" },
    onSelect: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { selected: TODAY },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return (
      <div className="w-gnb-control">
        <Calendar {...args} onSelect={(date) => updateArgs({ selected: date })} />
      </div>
    );
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Variant=Default" };
