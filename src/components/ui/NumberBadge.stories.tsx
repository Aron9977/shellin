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
    radius: {
      name: "Radius",
      options: ["md", "day-badge"],
      control: { type: "radio", labels: { md: "radius/md", "day-badge": "6 (Day Label Active)" } },
    },
    className: { table: { disable: true } },
  },
  args: { children: "26", filled: true, radius: "md" },
} satisfies Meta<typeof NumberBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      <VariantCell label="Fill=True, Radius=radius/md">
        <NumberBadge filled radius="md">26</NumberBadge>
      </VariantCell>
      <VariantCell label="Fill=True, Radius=6 (Day Label Active)">
        <NumberBadge filled radius="day-badge">26</NumberBadge>
      </VariantCell>
      <VariantCell label="Fill=False (Day Label 안)">
        <NumberBadge filled={false}>오늘</NumberBadge>
      </VariantCell>
    </VariantGrid>
  ),
};
