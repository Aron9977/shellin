import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceNumber } from "./ResourceNumber";

/** Resource/Number (Figma Components Library 33710:4724, 2026-12-15). Guide Popover 단계 표시의 번호 하나. Variant = Selected | Unselected */
const meta = {
  title: "Components/Guide Popover/Resource/Number",
  component: ResourceNumber,
  argTypes: {
    label: { name: "Label (숫자)", control: { type: "number", min: 0 } },
    selected: { name: "Variant", control: { type: "boolean" }, description: "True = Selected, False = Unselected" },
  },
  args: { label: 1, selected: true },
} satisfies Meta<typeof ResourceNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      <VariantCell label="Variant=Selected">
        <ResourceNumber label={1} selected />
      </VariantCell>
      <VariantCell label="Variant=Unselected">
        <ResourceNumber label={2} />
      </VariantCell>
    </VariantGrid>
  ),
};
