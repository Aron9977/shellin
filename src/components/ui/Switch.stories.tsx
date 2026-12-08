import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { Switch } from "./Switch";

/** Figma: Switch (358:80778). Size × Active × Disable = 8개 조합. 누르면 켜고 끈다 */
const meta = {
  title: "Components/Switch",
  component: Switch,
  argTypes: {
    size: { name: "Size", options: ["medium", "small"], control: { type: "radio", labels: { medium: "Medium", small: "Small" } } },
    active: { name: "Active", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    ariaLabel: { table: { disable: true } },
    onActiveChange: { table: { disable: true } },
  },
  args: { size: "medium", active: false, disable: false, ariaLabel: "스위치" },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Switch {...args} onActiveChange={(active) => updateArgs({ active })} />;
  },
};

const bool = (v: boolean) => (v ? "True" : "False");

/** 줄: Size, 칸: Active × Disable (8개) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {(["medium", "small"] as const).flatMap((size) =>
        [false, true].flatMap((disable) =>
          [false, true].map((active) => (
            <VariantCell
              key={`${size}${disable}${active}`}
              label={`Size=${size === "medium" ? "Medium" : "Small"}, Active=${bool(active)}, Disable=${bool(disable)}`}
            >
              <Switch size={size} active={active} disable={disable} ariaLabel="스위치" />
            </VariantCell>
          )),
        ),
      )}
    </VariantGrid>
  ),
};
