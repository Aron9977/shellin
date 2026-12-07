import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { GnbMenu } from "./GnbMenu";

/** Figma: GNB Menu (271:89724). Icon은 Icon Button의 아이콘 (등록된 아이콘 이름) */
const meta = {
  title: "GNB Menu",
  component: GnbMenu,
  argTypes: {
    active: { name: "Active", control: { type: "radio", labels: { true: "True", false: "False" } }, options: [true, false] },
    icon: { name: "Icon", options: iconNames, control: { type: "select" } },
    label: { name: "label (스크린리더)" },
  },
  args: { active: true, icon: "calendar", label: "캘린더" },
} satisfies Meta<typeof GnbMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[true, false].map((active) => (
        <VariantCell key={String(active)} label={`Active=${active ? "True" : "False"}`}>
          <GnbMenu active={active} icon="calendar" label="캘린더" />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
