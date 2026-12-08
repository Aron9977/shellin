import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Avatar } from "./Avatar";

/** Figma: Avatar (4:188). 쓰는 조합: Size=Medium(Home GNB), Size=XXL + Icon Badge(설정 > 계정) */
const meta = {
  title: "Avatar",
  component: Avatar,
  argTypes: {
    size: { name: "Size", options: ["medium", "xxl"], control: { type: "radio", labels: { medium: "Medium", xxl: "XXL" } } },
    iconBadge: { name: "Icon Badge", control: "boolean" },
    src: { name: "Picture (사진 주소, 비우면 Default)", control: "text" },
    alt: { name: "alt" },
    className: { table: { disable: true } },
  },
  args: { size: "medium", iconBadge: false },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      <VariantCell label="Size=Medium, Icon Badge=False">
        <Avatar size="medium" />
      </VariantCell>
      <VariantCell label="Size=XXL, Icon Badge=False">
        <Avatar size="xxl" />
      </VariantCell>
      <VariantCell label="Size=XXL, Icon Badge=True">
        <Avatar size="xxl" iconBadge />
      </VariantCell>
    </VariantGrid>
  ),
};
