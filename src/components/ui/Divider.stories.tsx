import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Divider } from "./Divider";

/** Figma: Divider/Divider (21:48395). Variant=Normal, Vertical=True | False. */
const meta = {
  title: "Components/Divider",
  component: Divider,
  argTypes: {
    vertical: { name: "Vertical", control: "boolean" },
    className: { table: { disable: true } },
  },
  args: { vertical: false },
  render: (args) => (
    <div className={args.vertical ? "flex h-control-xl" : "w-today"}>
      <Divider {...args} />
    </div>
  ),
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      <VariantCell label="Variant=Normal, Vertical=False">
        <div className="w-today">
          <Divider />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Normal, Vertical=True">
        <div className="flex h-control-xl">
          <Divider vertical />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
