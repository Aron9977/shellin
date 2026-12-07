import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ScrollBar } from "./ScrollBar";

/** Figma: Scroll Bar (24:51608). Home에서 쓰는 Size=Small, Position=Center, Percent=75% | 50%만. */
const meta = {
  title: "Scroll Bar",
  component: ScrollBar,
  argTypes: {
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    percent: { name: "Percent", options: ["75%", "50%"], control: { type: "radio" } },
    position: { name: "Position", options: ["center"], control: { type: "radio", labels: { center: "Center" } } },
    className: { table: { disable: true } },
  },
  args: { size: "small", percent: "75%", position: "center" },
  render: (args) => (
    <div className="flex h-[calc(var(--layout-hour-height)*4)]">
      <ScrollBar {...args} />
    </div>
  ),
} satisfies Meta<typeof ScrollBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {(["75%", "50%"] as const).map((percent) => (
        <VariantCell key={percent} label={`Size=Small, Position=Center, Percent=${percent}`}>
          <div className="flex h-[calc(var(--layout-hour-height)*4)]">
            <ScrollBar size="small" position="center" percent={percent} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
