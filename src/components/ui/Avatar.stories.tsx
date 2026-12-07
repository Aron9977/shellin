import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Avatar } from "./Avatar";

/** Figma: Avatar (4:188). Home에서 쓰는 Size=Medium만. */
const meta = {
  title: "Avatar",
  component: Avatar,
  argTypes: {
    size: { name: "Size", options: ["medium"], control: { type: "radio", labels: { medium: "Medium" } } },
    src: { name: "Picture (사진 주소, 비우면 Default)", control: "text" },
    alt: { name: "alt" },
    className: { table: { disable: true } },
  },
  args: { size: "medium" },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid>
      <VariantCell label="Size=Medium">
        <Avatar size="medium" />
      </VariantCell>
    </VariantGrid>
  ),
};
