import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { CATEGORY_COLORS } from "@/lib/tasks";
import { ColorPicker } from "./ColorPicker";

/** Color Picker (2026-12-04, Figma에 아직 없음). 카테고리 색 견본 8개 (시맨틱 컬러 토큰). 누르면 고른 색이 바뀐다 */
const meta = {
  title: "Color Picker",
  component: ColorPicker,
  argTypes: {
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    value: { name: "Value", options: [...CATEGORY_COLORS], control: { type: "select" } },
    colors: { table: { disable: true } },
    onChange: { table: { disable: true } },
  },
  args: { size: "small", value: "denotives-violet" },
  render: function Render(args) {
    const [, update] = useArgs();
    return <ColorPicker {...args} onChange={(value) => update({ value })} />;
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = { name: "Size=Small" };
