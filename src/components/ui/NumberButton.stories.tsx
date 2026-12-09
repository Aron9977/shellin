import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NumberButton } from "./NumberButton";

/**
 * Figma: Calendar/Number Button (7:24372, 이전 Number Badge). Calendar_Small·Day Label·Month Grid 세 곳에서 써서 스토리북은 Components 바로 아래 (2026-12-09, 이전에는 Calendar_Small의 리소스)
 * 이전 Calendar Day 디자인 (24×24, radius/md, Label 1/Tabular 14px).
 * Active=True 회색 칸(캘린더 오늘), Selected=True 파란 칸 + 빛 번짐(캘린더 선택한 날짜), Disable=True 흐린 글자(다른 달 날짜)
 */
const BOOL = { type: "radio" as const, labels: { true: "True", false: "False" } };

const meta = {
  title: "Components/Number Button",
  component: NumberButton,
  argTypes: {
    active: { name: "Active", options: [true, false], control: BOOL },
    selected: { name: "Selected", options: [true, false], control: BOOL },
    disable: { name: "Disable", options: [true, false], control: BOOL },
    children: { name: "Text", control: "text" },
    className: { table: { disable: true } },
  },
  args: { active: false, selected: false, disable: false, children: "26" },
} satisfies Meta<typeof NumberButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 누르면 Selected True ↔ False (Controls의 Selected도 같이 바뀐다) */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <NumberButton {...args} onClick={() => updateArgs({ selected: !args.selected })} />;
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {[false, true].map((disable) =>
        [false, true].map((selected) =>
          [false, true].map((active) => (
            <VariantCell
              key={`${disable}-${selected}-${active}`}
              label={`Active=${active ? "True" : "False"}, Selected=${selected ? "True" : "False"}, Disable=${disable ? "True" : "False"}`}
            >
              <NumberButton active={active} selected={selected} disable={disable}>
                22
              </NumberButton>
            </VariantCell>
          )),
        ),
      )}
    </VariantGrid>
  ),
};
