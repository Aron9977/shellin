import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NumberBadge } from "./NumberBadge";

/**
 * Number Badge: 누를 수 없는 개수 표시 (GNB 컨트롤 탭의 현황 메뉴·현황 목록·카테고리 필터 숫자).
 * 24×24, Label 1/Tabular - Regular, label/alternative. 누르는 숫자(날짜)는 Number Button.
 */
const meta = {
  title: "Components/Number Badge",
  component: NumberBadge,
  argTypes: {
    children: { name: "Text", control: "text" },
    className: { table: { disable: true } },
  },
  args: { children: "3" },
} satisfies Meta<typeof NumberBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {["0", "3", "12"].map((text) => (
        <VariantCell key={text} label={`Text=${text}`}>
          <NumberBadge>{text}</NumberBadge>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
