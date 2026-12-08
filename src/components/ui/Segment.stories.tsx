import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { Segment } from "./Segment";

/** Segment (Figma: Resource/Button, 21:48539. 이전 이름 Resource/Button, 2026-12-08). Segmented Control 안에서만 쓰는 리소스. Home에서 쓰는 Variant=Solid, Size=Small만. */
const meta = {
  title: "Components/Segmented Control/Resource/Segment",
  component: Segment,
  argTypes: {
    active: { name: "Active", control: "boolean" },
    variant: { name: "Variant", options: ["solid"], control: { type: "radio", labels: { solid: "Solid" } } },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    label: { name: "Label", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    divider: { name: "Divider", control: "boolean" },
    value: { table: { disable: true } },
  },
  args: { value: "segment", variant: "solid", size: "small", label: "인박스", active: true, divider: false },
  // 배경(fill/normal)·안쪽 여백은 Segmented Control이 그린다. 여기서는 flex-1인 Segment에 너비만 준다
  render: (args) => (
    <div className="flex w-[calc(var(--size-control-md)*2)]">
      <Segment {...args} />
    </div>
  ),
} satisfies Meta<typeof Segment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[true, false].map((active) => (
        <VariantCell key={String(active)} label={`Active=${active ? "True" : "False"}, Variant=Solid, Size=Small`}>
          <div className="flex w-[calc(var(--size-control-md)*2)]">
            <Segment value="segment" variant="solid" size="small" active={active} label={active ? "인박스" : "컨트롤"} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
