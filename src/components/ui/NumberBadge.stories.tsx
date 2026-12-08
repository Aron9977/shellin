import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NumberBadge } from "./NumberBadge";

/** Figma: Number Badge (7:24372). variant 속성 없음. Day Label 안의 "오늘"은 배경을 숨긴다 (Fill=False) */
const meta = {
  title: "Number Badge",
  component: NumberBadge,
  argTypes: {
    children: { name: "Text", control: "text" },
    filled: { name: "Fill (Day Label 안에서는 끔)", control: "boolean" },
    className: { table: { disable: true } },
  },
  args: { children: "26", filled: true },
} satisfies Meta<typeof NumberBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      <VariantCell label="Fill=True">
        <NumberBadge filled>26</NumberBadge>
      </VariantCell>
      <VariantCell label="Fill=False (Day Label 안)">
        <NumberBadge filled={false}>오늘</NumberBadge>
      </VariantCell>
    </VariantGrid>
  ),
};
