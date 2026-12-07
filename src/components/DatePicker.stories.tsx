import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { TODAY } from "@/data/sample";
import { DatePicker } from "./DatePicker";

/**
 * Date Picker (2026-12-04, Figma에 아직 없음). 디자인 시스템 Calendar로 날짜 하나를 고른다 (Task Detail의 날짜·마감).
 * 누르면 아래에 미니 캘린더, 날짜를 고르면 닫힌다. "지우기"로 비우고 "오늘"로 오늘
 */
const meta = {
  title: "Date Picker",
  component: DatePicker,
  argTypes: {
    value: { name: "Value (YYYY-MM-DD)", control: "text" },
    placeholder: { name: "Placeholder", control: "text" },
    clearable: { name: "지우기 버튼", control: "boolean" },
    today: { table: { disable: true } },
    ariaLabel: { table: { disable: true } },
    onChange: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { value: TODAY, today: TODAY, placeholder: "날짜 없음", clearable: true, ariaLabel: "날짜" },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, update] = useArgs();
    return (
      <div className="w-[var(--size-task-detail-field)]">
        <DatePicker {...args} onChange={(value) => update({ value })} />
      </div>
    );
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[TODAY, undefined].map((value) => (
        <VariantCell key={String(value)} label={value ? "Value=있음" : "Value=없음 (Placeholder)"}>
          <div className="w-[var(--size-task-detail-field)]">
            <DatePicker value={value} today={TODAY} placeholder="날짜 없음" clearable ariaLabel="날짜" onChange={() => {}} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
