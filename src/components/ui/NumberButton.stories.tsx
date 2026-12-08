import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NumberButton } from "./NumberButton";

/**
 * Figma: Calendar/Number Button (7:24372, 이전 Number Badge). 스토리북은 Calendar 폴더 안 Resource 아래 (2026-12-08)
 * Active=True 회색 칸(Calendar 오늘), False 칸 없음 (Day Label "오늘"·GNB 개수). Selected=True는 파란 칸 + 빛 번짐 (Calendar 선택한 날짜, Calendar Day Selected 57:95589)
 */
const BOOL = { type: "radio" as const, labels: { true: "True", false: "False" } };

const meta = {
  title: "Calendar/Resource/Number Button",
  component: NumberButton,
  argTypes: {
    active: { name: "Active", options: [true, false], control: BOOL },
    selected: { name: "Selected", options: [true, false], control: BOOL },
    children: { name: "Text", control: "text" },
    className: { table: { disable: true } },
  },
  args: { active: true, selected: false, children: "26" },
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
    <VariantGrid columns={2}>
      {[false, true].map((selected) =>
        [true, false].map((active) => (
          <VariantCell
            key={`${selected}-${active}`}
            label={`Active=${active ? "True" : "False"}, Selected=${selected ? "True" : "False"}`}
          >
            <NumberButton selected={selected} active={active}>
              22
            </NumberButton>
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
