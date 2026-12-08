import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceActionArea } from "./ResourceActionArea";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Figma: Resource/Action Area (362:80801). Variant=Default.
 * Figma 안 버튼은 Text Button·Solid Button(Primary). 코드에는 Solid Button Assistive만 있어 그걸 넣었다.
 */
const meta = {
  title: "Components/Resource/Action Area",
  component: ResourceActionArea,
  argTypes: {
    variant: { name: "Variant", options: ["default"], control: { type: "radio", labels: { default: "Default" } } },
    leadingContent: { table: { disable: true } },
    trailingContent: { table: { disable: true } },
  },
  args: {
    variant: "default",
    leadingContent: <TextButton>Text</TextButton>,
    trailingContent: <SolidButton>Text</SolidButton>,
  },
  render: (args) => (
    <div className="w-[var(--size-menu-w)]">
      <ResourceActionArea {...args} />
    </div>
  ),
} satisfies Meta<typeof ResourceActionArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid>
      <VariantCell label="Variant=Default">
        <div className="w-[var(--size-menu-w)]">
          <ResourceActionArea variant="default" leadingContent={<TextButton>Text</TextButton>} trailingContent={<SolidButton>Text</SolidButton>} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
