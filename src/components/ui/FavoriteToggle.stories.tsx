import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { FavoriteToggle } from "./FavoriteToggle";

/**
 * Figma: Favorite Toggle (42:77505). Active = True | False, Size = Small.
 * 누를 때마다 Active가 True ↔ False로 바뀌고 그대로 남는다 (컨트롤의 Active도 같이 바뀐다).
 */
const meta = {
  title: "Favorite Toggle",
  component: FavoriteToggle,
  argTypes: {
    active: { name: "Active", control: "boolean" },
    // Size는 Small 하나뿐이라, defaultActive·onActiveChange는 Active로 대신 보여서 컨트롤에서 숨긴다
    size: { table: { disable: true } },
    defaultActive: { table: { disable: true } },
    onActiveChange: { table: { disable: true } },
  },
  args: { active: false, size: "small" },
} satisfies Meta<typeof FavoriteToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [{ active }, updateArgs] = useArgs();
    return <FavoriteToggle {...args} active={active} onActiveChange={(next) => updateArgs({ active: next })} />;
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[false, true].map((active) => (
        <VariantCell key={String(active)} label={`Active=${active ? "True" : "False"}, Size=Small`}>
          <FavoriteToggle size="small" active={active} onActiveChange={() => {}} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
