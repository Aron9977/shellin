import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentType } from "react";
import { useArgs } from "storybook/preview-api";
import { iconNames } from "@/icons";
import { Select } from "./Select";

/**
 * Figma: Select (364:84142). Figma에 있는 36개 조합을 모두 스토리로 둔다.
 * Active = 값이 있음(value), Focus = 목록이 열린 모습(focus). 스토리 이름은 Figma variant 이름과 같다.
 * 맨 아래 "Interactive"에서 눌러서 열고 고르는 동작을 본다.
 */
const OPTIONS = [
  { value: "v", label: "Value" },
  { value: "long", label: "Value that is long enough to wrap onto a second line when Overflow is on" },
  ...Array.from({ length: 8 }, (_, i) => ({ value: `o${i}`, label: "텍스트" })),
];

/** 열린 목록(Menu)이 잘리지 않게 아래 공간을 둔다 */
const Open = (Story: ComponentType) => (
  <div className="pb-[var(--size-menu-max-h)]">
    <Story />
  </div>
);

const meta = {
  title: "Select",
  component: Select,
  argTypes: {
    size: {
      name: "Size",
      options: ["large", "medium", "small", "tiny"],
      control: { type: "radio", labels: { large: "Large", medium: "Medium", small: "Small", tiny: "Tiny" } },
    },
    value: { name: "Active (value)", options: [undefined, "v", "long"], control: { type: "select", labels: { v: "Value", long: "Long value" } } },
    focus: { name: "Focus", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    overflow: { name: "Overflow", control: "boolean" },
    heading: { name: "Heading (Text)", control: "text" },
    required: { name: "Required", control: "boolean" },
    supportingText: { name: "Supporting Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    searchTab: { name: "Menu Search Tab", control: "boolean" },
    placeholder: { name: "Placeholder", control: "text" },
    options: { table: { disable: true } },
    onChange: { table: { disable: true } },
    ariaLabel: { table: { disable: true } },
  },
  args: { size: "medium", options: OPTIONS, placeholder: "Placeholder", ariaLabel: "Select" },
  decorators: [
    (Story) => (
      <div className="w-[var(--size-menu-w)]">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Select {...args} onChange={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 364:80766 */
export const SLarge: Story = { name: "Size=Large, Active=False, Focus=False, Disable=False, Overflow=False", args: {"size":"large"} };
/** Figma 364:80791 */
export const SLargeActive: Story = { name: "Size=Large, Active=True, Focus=False, Disable=False, Overflow=False", args: {"size":"large","value":"v"} };
/** Figma 364:80816 */
export const SLargeFocus: Story = { name: "Size=Large, Active=False, Focus=True, Disable=False, Overflow=False", args: {"size":"large","focus":true}, decorators: [Open] };
/** Figma 364:81249 */
export const SLargeActiveFocus: Story = { name: "Size=Large, Active=True, Focus=True, Disable=False, Overflow=False", args: {"size":"large","value":"v","focus":true}, decorators: [Open] };
/** Figma 364:81477 */
export const SLargeActiveOverflow: Story = { name: "Size=Large, Active=True, Focus=False, Disable=False, Overflow=True", args: {"size":"large","value":"long","overflow":true} };
/** Figma 364:81502 */
export const SLargeActiveFocusOverflow: Story = { name: "Size=Large, Active=True, Focus=True, Disable=False, Overflow=True", args: {"size":"large","value":"long","focus":true,"overflow":true}, decorators: [Open] };
/** Figma 364:81730 */
export const SLargeDisable: Story = { name: "Size=Large, Active=False, Focus=False, Disable=True, Overflow=False", args: {"size":"large","disable":true} };
/** Figma 364:81749 */
export const SLargeActiveDisable: Story = { name: "Size=Large, Active=True, Focus=False, Disable=True, Overflow=False", args: {"size":"large","value":"v","disable":true} };
/** Figma 364:81768 */
export const SLargeActiveDisableOverflow: Story = { name: "Size=Large, Active=True, Focus=False, Disable=True, Overflow=True", args: {"size":"large","value":"long","disable":true,"overflow":true} };
/** Figma 364:81787 */
export const SMedium: Story = { name: "Size=Medium, Active=False, Focus=False, Disable=False, Overflow=False", args: {"size":"medium"} };
/** Figma 364:81812 */
export const SMediumActive: Story = { name: "Size=Medium, Active=True, Focus=False, Disable=False, Overflow=False", args: {"size":"medium","value":"v"} };
/** Figma 364:81837 */
export const SMediumFocus: Story = { name: "Size=Medium, Active=False, Focus=True, Disable=False, Overflow=False", args: {"size":"medium","focus":true}, decorators: [Open] };
/** Figma 364:82065 */
export const SMediumActiveFocus: Story = { name: "Size=Medium, Active=True, Focus=True, Disable=False, Overflow=False", args: {"size":"medium","value":"v","focus":true}, decorators: [Open] };
/** Figma 364:82293 */
export const SMediumActiveOverflow: Story = { name: "Size=Medium, Active=True, Focus=False, Disable=False, Overflow=True", args: {"size":"medium","value":"long","overflow":true} };
/** Figma 364:82318 */
export const SMediumActiveFocusOverflow: Story = { name: "Size=Medium, Active=True, Focus=True, Disable=False, Overflow=True", args: {"size":"medium","value":"long","focus":true,"overflow":true}, decorators: [Open] };
/** Figma 364:82546 */
export const SMediumDisable: Story = { name: "Size=Medium, Active=False, Focus=False, Disable=True, Overflow=False", args: {"size":"medium","disable":true} };
/** Figma 364:82565 */
export const SMediumActiveDisable: Story = { name: "Size=Medium, Active=True, Focus=False, Disable=True, Overflow=False", args: {"size":"medium","value":"v","disable":true} };
/** Figma 364:82584 */
export const SMediumActiveDisableOverflow: Story = { name: "Size=Medium, Active=True, Focus=False, Disable=True, Overflow=True", args: {"size":"medium","value":"long","disable":true,"overflow":true} };
/** Figma 364:82603 */
export const SSmall: Story = { name: "Size=Small, Active=False, Focus=False, Disable=False, Overflow=False", args: {"size":"small"} };
/** Figma 364:82628 */
export const SSmallActive: Story = { name: "Size=Small, Active=True, Focus=False, Disable=False, Overflow=False", args: {"size":"small","value":"v"} };
/** Figma 364:82653 */
export const SSmallFocus: Story = { name: "Size=Small, Active=False, Focus=True, Disable=False, Overflow=False", args: {"size":"small","focus":true}, decorators: [Open] };
/** Figma 364:82881 */
export const SSmallActiveFocus: Story = { name: "Size=Small, Active=True, Focus=True, Disable=False, Overflow=False", args: {"size":"small","value":"v","focus":true}, decorators: [Open] };
/** Figma 364:83109 */
export const SSmallActiveOverflow: Story = { name: "Size=Small, Active=True, Focus=False, Disable=False, Overflow=True", args: {"size":"small","value":"long","overflow":true} };
/** Figma 364:83134 */
export const SSmallActiveFocusOverflow: Story = { name: "Size=Small, Active=True, Focus=True, Disable=False, Overflow=True", args: {"size":"small","value":"long","focus":true,"overflow":true}, decorators: [Open] };
/** Figma 364:83362 */
export const SSmallDisable: Story = { name: "Size=Small, Active=False, Focus=False, Disable=True, Overflow=False", args: {"size":"small","disable":true} };
/** Figma 364:83381 */
export const SSmallActiveDisable: Story = { name: "Size=Small, Active=True, Focus=False, Disable=True, Overflow=False", args: {"size":"small","value":"v","disable":true} };
/** Figma 364:83400 */
export const SSmallActiveDisableOverflow: Story = { name: "Size=Small, Active=True, Focus=False, Disable=True, Overflow=True", args: {"size":"small","value":"long","disable":true,"overflow":true} };
/** Figma 364:83419 */
export const STiny: Story = { name: "Size=Tiny, Active=False, Focus=False, Disable=False, Overflow=False", args: {"size":"tiny"} };
/** Figma 364:84129 */
export const STinyActive: Story = { name: "Size=Tiny, Active=True, Focus=False, Disable=False, Overflow=False", args: {"size":"tiny","value":"v"} };
/** Figma 364:83432 */
export const STinyFocus: Story = { name: "Size=Tiny, Active=False, Focus=True, Disable=False, Overflow=False", args: {"size":"tiny","focus":true}, decorators: [Open] };
/** Figma 364:83648 */
export const STinyActiveFocus: Story = { name: "Size=Tiny, Active=True, Focus=True, Disable=False, Overflow=False", args: {"size":"tiny","value":"v","focus":true}, decorators: [Open] };
/** Figma 364:83864 */
export const STinyActiveOverflow: Story = { name: "Size=Tiny, Active=True, Focus=False, Disable=False, Overflow=True", args: {"size":"tiny","value":"long","overflow":true} };
/** Figma 364:83877 */
export const STinyActiveFocusOverflow: Story = { name: "Size=Tiny, Active=True, Focus=True, Disable=False, Overflow=True", args: {"size":"tiny","value":"long","focus":true,"overflow":true}, decorators: [Open] };
/** Figma 364:84093 */
export const STinyDisable: Story = { name: "Size=Tiny, Active=False, Focus=False, Disable=True, Overflow=False", args: {"size":"tiny","disable":true} };
/** Figma 364:84105 */
export const STinyActiveDisable: Story = { name: "Size=Tiny, Active=True, Focus=False, Disable=True, Overflow=False", args: {"size":"tiny","value":"v","disable":true} };
/** Figma 364:84117 */
export const STinyActiveDisableOverflow: Story = { name: "Size=Tiny, Active=True, Focus=False, Disable=True, Overflow=True", args: {"size":"tiny","value":"long","disable":true,"overflow":true} };

/** 눌러서 열고, ↑↓·Enter로 고르고, 바깥 클릭·Esc로 닫는다 */
export const Interactive: Story = {
  name: "Interactive",
  args: { heading: "Title", required: true, supportingText: "Supporting Text" },
  decorators: [Open],
};
