import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { Checkbox } from "./Checkbox";

/** Figma: Checkbox (7:24980). Resource/Check box + Label. 상자나 글자를 누르면 체크가 바뀐다 */
const meta = {
  title: "Checkbox",
  component: Checkbox,
  argTypes: {
    size: { name: "Size", options: ["small", "medium"], control: { type: "radio", labels: { small: "Small", medium: "Medium" } } },
    checked: { name: "Variant (Checked)", control: "boolean" },
    tight: { name: "Tight", control: "boolean" },
    bold: { name: "Bold", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    label: { name: "┗ Label", control: "text" },
    ariaLabel: { table: { disable: true } },
    color: { table: { disable: true } },
    onCheckedChange: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { size: "medium", checked: false, tight: false, bold: false, disable: false, label: "텍스트" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Checkbox {...args} onCheckedChange={(checked) => updateArgs({ checked })} />;
  },
};

const COLUMNS = [
  { label: "Variant=Unchecked", checked: false },
  { label: "Variant=Checked", checked: true },
  { label: "Variant=Checked, Bold=True", checked: true, bold: true },
  { label: "Variant=Checked, Tight=True", checked: true, tight: true },
  { label: "Variant=Checked, Disable=True", checked: true, disable: true },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={COLUMNS.length}>
      {(["medium", "small"] as const).flatMap((size) =>
        COLUMNS.map(({ label, ...props }) => (
          <VariantCell key={size + label} label={`Size=${size === "medium" ? "Medium" : "Small"}, ${label}`}>
            <Checkbox size={size} label="텍스트" {...props} />
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
