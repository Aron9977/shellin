import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentType } from "react";
import { useArgs } from "storybook/preview-api";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection, VariantSections } from "@/stories/VariantGrid";
import { Select } from "./Select";

/**
 * Figma: Select (364:84142). All Variants에 Figma에 있는 36개 조합을 모두 둔다.
 * Active = 값이 있음(value), Focus = 목록이 열린 모습(focus).
 * Default에서 눌러서 열고, ↑↓·Enter로 고르고, 바깥 클릭·Esc로 닫는 동작을 본다.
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
  title: "Components/Select",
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
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  args: { heading: "Title", required: true, supportingText: "Supporting Text" },
  decorators: [Open],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return (
      <div className="w-[var(--size-menu-w)]">
        <Select {...args} onChange={(value) => updateArgs({ value })} />
      </div>
    );
  },
};

const SIZES = [
  ["large", "Large"],
  ["medium", "Medium"],
  ["small", "Small"],
  ["tiny", "Tiny"],
] as const;

type Combo = { active: boolean; disable?: boolean; overflow?: boolean };
const label = ({ active, disable = false, overflow = false }: Combo, focus: boolean) =>
  `Active=${active ? "True" : "False"}, Focus=${focus ? "True" : "False"}, Disable=${disable ? "True" : "False"}, Overflow=${overflow ? "True" : "False"}`;

/** Figma에 있는 조합만 (Overflow는 Active=True일 때, Disable은 Focus=False일 때) */
const CLOSED: Combo[] = [
  { active: false },
  { active: true },
  { active: true, overflow: true },
  { active: false, disable: true },
  { active: true, disable: true },
  { active: true, disable: true, overflow: true },
];
const OPEN: Combo[] = [{ active: false }, { active: true }, { active: true, overflow: true }];

function Cell({ size, combo, focus }: { size: (typeof SIZES)[number]; combo: Combo; focus: boolean }) {
  return (
    <VariantCell label={`Size=${size[1]}, ${label(combo, focus)}`} className={focus ? "pb-[var(--size-menu-max-h)]" : undefined}>
      <div className="w-[var(--size-menu-w)]">
        <Select
          size={size[0]}
          options={OPTIONS}
          placeholder="Placeholder"
          ariaLabel="Select"
          value={combo.active ? (combo.overflow ? "long" : "v") : undefined}
          overflow={combo.overflow}
          disable={combo.disable}
          focus={focus || undefined}
        />
      </div>
    </VariantCell>
  );
}

/** 줄: Size, 칸: Active·Disable·Overflow. 목록이 열린 Focus=True는 아래 묶음 (36개) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantSections>
      <VariantSection title="Focus=False">
        <VariantGrid columns={CLOSED.length}>
          {SIZES.flatMap((size) => CLOSED.map((combo) => <Cell key={size[0] + label(combo, false)} size={size} combo={combo} focus={false} />))}
        </VariantGrid>
      </VariantSection>
      <VariantSection title="Focus=True">
        <VariantGrid columns={OPEN.length}>
          {SIZES.flatMap((size) => OPEN.map((combo) => <Cell key={size[0] + label(combo, true)} size={size} combo={combo} focus />))}
        </VariantGrid>
      </VariantSection>
    </VariantSections>
  ),
};
