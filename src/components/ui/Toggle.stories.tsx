import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { Toggle } from "./Toggle";

/** Figma: Toggle (271:89724, 이전 Toggle Button, GNB Menu). Icon은 Icon Button의 아이콘 (등록된 아이콘 이름) */
const meta = {
  title: "Components/Toggle",
  component: Toggle,
  argTypes: {
    active: { name: "Active", control: { type: "radio", labels: { true: "True", false: "False" } }, options: [true, false] },
    icon: { name: "Icon", options: iconNames, control: { type: "select" } },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: { active: true, icon: "calendar", ariaLabel: "캘린더" },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 누르면 Active True ↔ False (Controls의 Active도 같이 바뀐다) */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Toggle {...args} onClick={() => updateArgs({ active: !args.active })} />;
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[true, false].map((active) => (
        <VariantCell key={String(active)} label={`Active=${active ? "True" : "False"}`}>
          <Toggle active={active} icon="calendar" ariaLabel="캘린더" />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
