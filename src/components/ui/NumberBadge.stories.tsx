import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NumberBadge, type NumberBadgeVariant } from "./NumberBadge";

/** Figma: Number Badge (7:24372). Primary는 Calendar Day Selected(57:95589)의 파란 칸. Day Label "오늘"·GNB 개수는 Tertiary */
const VARIANTS: NumberBadgeVariant[] = ["primary", "secondary", "tertiary"];
const LABEL: Record<NumberBadgeVariant, string> = { primary: "Primary", secondary: "Secondary", tertiary: "Tertiary" };

const meta = {
  title: "Number Badge",
  component: NumberBadge,
  argTypes: {
    variant: { name: "Variant", options: VARIANTS, control: { type: "radio", labels: LABEL } },
    children: { name: "Text", control: "text" },
    className: { table: { disable: true } },
  },
  args: { variant: "secondary", children: "26" },
} satisfies Meta<typeof NumberBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {VARIANTS.map((variant) => (
        <VariantCell key={variant} label={`Variant=${LABEL[variant]}`}>
          <NumberBadge variant={variant}>{variant === "tertiary" ? "오늘" : "22"}</NumberBadge>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
