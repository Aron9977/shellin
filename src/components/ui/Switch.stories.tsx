import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { Switch } from "./Switch";

/** Figma: Switch (358:80778). Size × Active × Disable = 8개 조합. 누르면 켜고 끈다 */
const meta = {
  title: "Switch",
  component: Switch,
  argTypes: {
    size: { name: "Size", options: ["medium", "small"], control: { type: "radio", labels: { medium: "Medium", small: "Small" } } },
    active: { name: "Active", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    label: { table: { disable: true } },
    onActiveChange: { table: { disable: true } },
  },
  args: { size: "medium", active: false, disable: false, label: "스위치" },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Switch {...args} onActiveChange={(active) => updateArgs({ active })} />;
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MediumOff: Story = { name: "Size=Medium, Active=False, Disable=False" };
export const MediumOn: Story = { name: "Size=Medium, Active=True, Disable=False", args: { active: true } };
export const MediumOffDisable: Story = { name: "Size=Medium, Active=False, Disable=True", args: { disable: true } };
export const MediumOnDisable: Story = { name: "Size=Medium, Active=True, Disable=True", args: { active: true, disable: true } };
export const SmallOff: Story = { name: "Size=Small, Active=False, Disable=False", args: { size: "small" } };
export const SmallOn: Story = { name: "Size=Small, Active=True, Disable=False", args: { size: "small", active: true } };
export const SmallOffDisable: Story = { name: "Size=Small, Active=False, Disable=True", args: { size: "small", disable: true } };
export const SmallOnDisable: Story = {
  name: "Size=Small, Active=True, Disable=True",
  args: { size: "small", active: true, disable: true },
};

/** Figma 페이지처럼 8개를 한 화면에 */
export const AllVariants: Story = {
  name: "All Variants",
  render: () => (
    <div className="flex flex-col items-center gap-lg">
      {(["medium", "small"] as const).map((size) =>
        [false, true].flatMap((disable) =>
          [false, true].map((active) => (
            <Switch key={`${size}${disable}${active}`} size={size} active={active} disable={disable} label="스위치" />
          )),
        ),
      )}
    </div>
  ),
};
