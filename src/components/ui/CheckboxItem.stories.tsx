import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { CheckboxItem } from "./CheckboxItem";

/** Figma: Checkbox Item (7:24980, 이전 이름 Checkbox). Checkbox(리소스 Checkbox Item/Checkbox) + Label. 상자나 글자를 누르면 체크가 바뀐다 */
const meta = {
  title: "Checkbox Item",
  component: CheckboxItem,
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
} satisfies Meta<typeof CheckboxItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <CheckboxItem {...args} onCheckedChange={(checked) => updateArgs({ checked })} />;
  },
};

const COLUMNS = [
  { label: "Variant=Unchecked", checked: false },
  { label: "Variant=Checked", checked: true },
  { label: "Variant=Checked, Bold=True", checked: true, bold: true },
  { label: "Variant=Checked, Tight=True", checked: true, tight: true },
  { label: "Variant=Checked, Disable=True", checked: true, disable: true },
];

/** 글자 한 줄, 두 줄 (두 줄이면 상자는 첫 줄에 맞춰 위에 온다) */
const LINES = [
  { name: "", text: "텍스트" },
  { name: " (두 줄)", text: "텍스트\n두 번째 줄" },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={COLUMNS.length}>
      {LINES.flatMap((lines) =>
        (["medium", "small"] as const).flatMap((size) =>
          COLUMNS.map(({ label, ...props }) => (
            <VariantCell
              key={lines.name + size + label}
              label={`Size=${size === "medium" ? "Medium" : "Small"}, ${label}${lines.name}`}
            >
              <CheckboxItem size={size} label={lines.text} {...props} />
            </VariantCell>
          )),
        ),
      )}
    </VariantGrid>
  ),
};
