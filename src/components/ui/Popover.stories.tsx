import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Popover, pointAnchor } from "./Popover";

/**
 * Popover (2026-12-04, Figma에 아직 없음). 기준 위치 옆·아래에 떠 있는 판.
 * Task Detail·Task Menu·Period Picker·Color Picker가 이 위에 놓인다. 바깥 클릭·Esc → onClose
 */
const meta = {
  title: "Popover",
  component: Popover,
  argTypes: {
    placement: { name: "Placement", options: ["below", "side"], control: { type: "radio", labels: { below: "Below", side: "Side" } } },
    surface: { name: "Surface", control: "boolean" },
    anchor: { table: { disable: true } },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: {
    anchor: pointAnchor(80, 80),
    placement: "below",
    surface: true,
    children: <p className="p-md typo-label-1-regular text-label-normal">Popover 내용</p>,
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Below: Story = { name: "Placement=Below" };
export const Side: Story = { name: "Placement=Side", args: { placement: "side", anchor: { left: 40, top: 80, right: 240, bottom: 120 } } };
