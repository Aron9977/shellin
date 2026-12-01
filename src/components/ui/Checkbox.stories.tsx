import type { Meta, StoryObj } from "@storybook/nextjs-vite";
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
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Checkbox {...args} onCheckedChange={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MediumUnchecked: Story = { name: "Size=Medium, Variant=Unchecked, Tight=False, Bold=False" };
export const MediumChecked: Story = { name: "Size=Medium, Variant=Checked, Tight=False, Bold=False", args: { checked: true } };
export const MediumBold: Story = { name: "Size=Medium, Variant=Checked, Tight=False, Bold=True", args: { checked: true, bold: true } };
export const SmallTight: Story = { name: "Size=Small, Variant=Checked, Tight=True, Bold=False", args: { size: "small", tight: true, checked: true } };
export const Disable: Story = { name: "Size=Medium, Variant=Checked, Disable=True", args: { checked: true, disable: true } };
