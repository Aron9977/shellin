import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CharacterNumber } from "./CharacterNumber";

/**
 * Figma: TextField 안의 Character Number (21:44356). TextField의 리소스: 글자 수 표시 "2/20".
 * Count(적은 글자 수)가 Limit(넣을 수 있는 글자 수)을 넘으면 status/negative.
 * TextField에서는 Character Number(characterLimit)를 켜면 적은 글자 수를 직접 세어 보여 준다.
 */
const meta = {
  title: "Components/TextField/Resource/Character Number",
  component: CharacterNumber,
  argTypes: {
    count: { name: "Count (적은 글자 수)", control: { type: "number", min: 0 } },
    limit: { name: "Limit (넣을 수 있는 글자 수)", control: { type: "number", min: 1 } },
    disable: { name: "Disable", control: "boolean" },
  },
  args: { count: 2, limit: 20, disable: false },
} satisfies Meta<typeof CharacterNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const CELLS = [
  { label: "Count=0, Limit=20", props: { count: 0, limit: 20 } },
  { label: "Count=12, Limit=20", props: { count: 12, limit: 20 } },
  { label: "Count=20, Limit=20", props: { count: 20, limit: 20 } },
  { label: "Count=24, Limit=20 (넘음)", props: { count: 24, limit: 20 } },
  { label: "Count=12, Limit=20, Disable=True", props: { count: 12, limit: 20, disable: true } },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={5}>
      {CELLS.map(({ label, props }) => (
        <VariantCell key={label} label={label}>
          <CharacterNumber {...props} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
