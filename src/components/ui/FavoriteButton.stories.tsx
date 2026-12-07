import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { FavoriteButton } from "./FavoriteButton";

/**
 * Figma: Favorite Button (42:77505). Active = True | False, Size = Small.
 * 누를 때마다 Active가 True ↔ False로 바뀌고 그대로 남는다 (컨트롤의 Active도 같이 바뀐다).
 */
const meta = {
  title: "Favorite Button",
  component: FavoriteButton,
  argTypes: {
    active: { name: "Active", control: "boolean" },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
  },
  args: { active: false, size: "small" },
} satisfies Meta<typeof FavoriteButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [{ active }, updateArgs] = useArgs();
    return <FavoriteButton {...args} active={active} onActiveChange={(next) => updateArgs({ active: next })} />;
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[false, true].map((active) => (
        <VariantCell key={String(active)} label={`Active=${active ? "True" : "False"}, Size=Small`}>
          <FavoriteButton size="small" active={active} onActiveChange={() => {}} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
