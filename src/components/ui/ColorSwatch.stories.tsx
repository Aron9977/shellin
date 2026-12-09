import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORY_COLORS } from "@/lib/tasks";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ColorSwatch } from "./ColorSwatch";

/**
 * Color Swatch (Figma에 아직 없음 → 코드 먼저). 색 한 칸.
 * Size = Large(20, radius 8: Color Picker의 견본) | Small(12, radius 4: 월 뷰 일정 줄의 카테고리 색)
 */
const COLORS = CATEGORY_COLORS.map((name) => [name, `var(--${name})`] as const);
const SIZES = [
  ["large", "Large"],
  ["small", "Small"],
] as const;

const meta = {
  title: "Components/Color Swatch",
  component: ColorSwatch,
  argTypes: {
    size: {
      name: "Size",
      options: SIZES.map(([value]) => value),
      control: { type: "radio", labels: Object.fromEntries(SIZES) },
    },
    color: {
      name: "Color (시맨틱 컬러)",
      options: COLORS.map(([, value]) => value),
      control: { type: "select", labels: Object.fromEntries(COLORS.map(([name, value]) => [value, name])) },
    },
  },
  args: { size: "large", color: "var(--denotives-violet)" },
} satisfies Meta<typeof ColorSwatch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 줄: Size, 칸: 카테고리 색 8개 */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={COLORS.length}>
      {SIZES.flatMap(([size, sizeName]) =>
        COLORS.map(([name, color]) => (
          <VariantCell key={size + name} label={`Size=${sizeName}, Color=${name}`}>
            <ColorSwatch size={size} color={color} />
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
