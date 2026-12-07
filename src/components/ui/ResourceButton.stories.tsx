import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { ResourceButton } from "./ResourceButton";

/** Figma: Resource/Button (21:48539). Segmented Control의 Segment. Home에서 쓰는 Variant=Solid, Size=Small만. */
const meta = {
  title: "Resource/Button",
  component: ResourceButton,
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
  render: (args) => (
    <div className="flex w-[calc(var(--size-control-md)*2)] rounded-segment bg-fill-normal p-3xs">
      <ResourceButton {...args} />
    </div>
  ),
} satisfies Meta<typeof ResourceButton>;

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
          <div className="flex w-[calc(var(--size-control-md)*2)] rounded-segment bg-fill-normal p-3xs">
            <ResourceButton value="segment" variant="solid" size="small" active={active} label={active ? "인박스" : "컨트롤"} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
