import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps, ComponentType } from "react";
import { useArgs } from "storybook/preview-api";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection, VariantSections } from "@/stories/VariantGrid";
import { ColorSwatch } from "./ColorSwatch";
import { Select } from "./Select";
import { StatusToggle } from "./StatusToggle";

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

/** Leading Content가 있는 항목: 고른 항목의 것이 값 왼쪽에도 보인다 (Task Detail의 카테고리 · 상태) */
const CATEGORY_OPTIONS = [
  { value: "v", label: "업무", leadingContent: <ColorSwatch size="small" color="var(--denotives-violet)" /> },
  { value: "long", label: "학업", leadingContent: <ColorSwatch size="small" color="var(--denotives-red)" /> },
  { value: "routine", label: "루틴", leadingContent: <ColorSwatch size="small" color="var(--denotives-yellow)" /> },
];
const STATUS_OPTIONS = [
  { value: "v", label: "미완료", leadingContent: <StatusToggle readOnly state="unchecked" ariaLabel="미완료" /> },
  { value: "long", label: "진행중", leadingContent: <StatusToggle readOnly state="in-progress" ariaLabel="진행중" /> },
  { value: "done", label: "완료", leadingContent: <StatusToggle readOnly state="checked" ariaLabel="완료" /> },
];
const OPTION_SETS = { 없음: OPTIONS, "Color Swatch": CATEGORY_OPTIONS, "Status Toggle": STATUS_OPTIONS };

/** 열린 목록(Menu)이 잘리지 않게 아래 공간을 둔다 */
const Open = (Story: ComponentType) => (
  <div className="pb-[var(--size-menu-max-h)]">
    <Story />
  </div>
);

/** 스토리 컨트롤 전용: Heading·Supporting Text를 켜고 끄는 스위치 (Figma의 불린 속성과 같다) */
type Args = ComponentProps<typeof Select> & {
  showHeading?: boolean;
  showSupportingText?: boolean;
  /** 항목의 Leading Content: 항목(options)을 Leading Content가 있는 것으로 바꿔 본다 */
  leadingContent?: keyof typeof OPTION_SETS;
};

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
    // Figma처럼 Heading·Supporting Text는 켜고 끄는 스위치 + 글자 (끄면 heading·supportingText를 넘기지 않는다)
    showHeading: { name: "Heading", control: "boolean" },
    heading: { name: "┗ Text", control: "text", if: { arg: "showHeading" } },
    required: { name: "┗ Required", control: "boolean", if: { arg: "showHeading" } },
    showSupportingText: { name: "Supporting Text", control: "boolean" },
    supportingText: { name: "┗ Supporting Text 글자", control: "text", if: { arg: "showSupportingText" } },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    leadingContent: { name: "Leading Content (항목의)", options: Object.keys(OPTION_SETS), control: { type: "radio" } },
    valueLeadingContent: { name: "┗ 값 왼쪽에도 보이기 (valueLeadingContent)", control: "boolean" },
    searchTab: { name: "Menu Search Tab", control: "boolean" },
    menuPlacement: {
      name: "Menu Placement",
      options: ["fill", "start", "end"],
      control: { type: "radio", labels: { fill: "Fill", start: "Start", end: "End" } },
    },
    placeholder: { name: "Placeholder", control: "text" },
    options: { table: { disable: true } },
    onChange: { table: { disable: true } },
    ariaLabel: { table: { disable: true } },
  },
  args: { size: "medium", options: OPTIONS, placeholder: "Placeholder", ariaLabel: "Select", leadingContent: "없음", valueLeadingContent: true, menuPlacement: "fill" },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
  name: "Default",
  args: { showHeading: true, heading: "Title", required: true, showSupportingText: true, supportingText: "Supporting Text" },
  decorators: [Open],
  render: function Render({ showHeading, showSupportingText, leadingContent = "없음", ...args }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <div className="w-[var(--size-menu-w)]">
        <Select
          {...args}
          options={OPTION_SETS[leadingContent]}
          heading={showHeading ? args.heading : undefined}
          supportingText={showSupportingText ? args.supportingText : undefined}
          onChange={(value) => updateArgs({ value })}
        />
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

/** 위 제목·필수 표시·아래 도움말을 켜고 끈 모습 (Size=Medium) */
const EXTRAS: { label: string; props: Partial<ComponentProps<typeof Select>> }[] = [
  { label: "Heading=True, Required=False", props: { heading: "Title" } },
  { label: "Heading=True, Required=True", props: { heading: "Title", required: true } },
  { label: "Supporting Text=True", props: { supportingText: "Supporting Text" } },
  { label: "Heading=True, Required=True, Supporting Text=True", props: { heading: "Title", required: true, supportingText: "Supporting Text" } },
  { label: "Heading=True, Supporting Text=True, Disable=True", props: { heading: "Title", required: true, supportingText: "Supporting Text", disable: true } },
];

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
      <VariantSection title="Heading · Required · Supporting Text">
        <VariantGrid columns={EXTRAS.length}>
          {EXTRAS.map(({ label: extraLabel, props }) => (
            <VariantCell key={extraLabel} label={extraLabel}>
              <div className="w-[var(--size-menu-w)]">
                <Select size="medium" options={OPTIONS} placeholder="Placeholder" ariaLabel="Select" {...props} />
              </div>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
      <VariantSection title="Leading Content (항목이 갖고 있는 것. 고른 항목의 것이 값 왼쪽에 보인다)">
        <VariantGrid columns={5}>
          {(
            [
              ["Size=Small, Leading Content=Color Swatch", "small", CATEGORY_OPTIONS, false, true],
              ["Size=Small, Leading Content=Status Toggle", "small", STATUS_OPTIONS, false, true],
              // 값 왼쪽에는 보이지 않고 목록의 항목에만 보인다 (Task Detail 상태 = 미완료)
              ["Size=Small, Leading Content=Status Toggle, valueLeadingContent=False", "small", STATUS_OPTIONS, false, false],
              ["Size=Medium, Leading Content=Color Swatch", "medium", CATEGORY_OPTIONS, false, true],
              ["Size=Small, Leading Content=Color Swatch, Disable=True", "small", CATEGORY_OPTIONS, true, true],
            ] as const
          ).map(([cellLabel, size, options, disable, valueLeadingContent]) => (
            <VariantCell key={cellLabel} label={cellLabel}>
              <div className="w-[var(--size-menu-w)]">
                <Select size={size} options={[...options]} value="long" disable={disable} valueLeadingContent={valueLeadingContent} ariaLabel="Select" />
              </div>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
      <VariantSection title="Menu Placement (좁은 Select에서 열린 목록의 너비와 놓이는 쪽)">
        <VariantGrid columns={3}>
          {(
            [
              ["fill", "Fill"],
              ["start", "Start"],
              ["end", "End"],
            ] as const
          ).map(([menuPlacement, name]) => (
            <VariantCell key={menuPlacement} label={`Size=Small, Menu Placement=${name}`} className="pb-[var(--size-menu-max-h)]">
              <div className="flex w-[var(--size-menu-w)] justify-end">
                <div className="w-[var(--size-menu-min-w)]">
                  <Select size="small" options={OPTIONS} value="v" ariaLabel="Select" menuPlacement={menuPlacement} focus />
                </div>
              </div>
            </VariantCell>
          ))}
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
