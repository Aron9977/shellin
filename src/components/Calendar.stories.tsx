import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { TODAY } from "@/data/sample";
import { Calendar } from "./Calendar";

/**
 * Figma: Calendar (57:95669). Variant = Default
 * 날짜를 누르면 선택(파란색, 투데이 날짜)이 옮겨 가고, 위·아래 화살표로 달을 넘긴다. 다른 달 날짜를 누르면 그 달로 넘어간다.
 * 회색 배경은 타임블록이 보여 주는 기간. 시작일·일수를 바꿔 3·5일 기간도 볼 수 있다
 */
const meta = {
  title: "Calendar",
  component: Calendar,
  argTypes: {
    selected: { name: "선택한 날짜 (투데이)", control: "text" },
    today: { name: "오늘 (Focus)", control: "text" },
    rangeStart: { name: "기간 시작일 (타임블록)", control: "text" },
    rangeDays: { name: "기간 일수", options: [3, 5, 7], control: { type: "radio" } },
    onSelect: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { selected: "2026-10-24", today: TODAY, rangeStart: "2026-10-19", rangeDays: 7 },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return (
      <div className="w-gnb-control">
        <Calendar {...args} onSelect={(date) => updateArgs({ selected: date })} />
      </div>
    );
  },
};

/** 회색 배경(타임블록 기간): 주 7일, 3일 (줄을 넘는 기간은 줄마다 나눠 칠한다) */
const RANGES = [
  { label: "Variant=Default, 기간=7일", rangeStart: "2026-10-19", rangeDays: 7 },
  { label: "Variant=Default, 기간=3일 (줄을 넘김)", rangeStart: "2026-10-24", rangeDays: 3 },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {RANGES.map(({ label, ...range }) => (
        <VariantCell key={label} label={label}>
          <div className="w-gnb-control">
            <Calendar selected="2026-10-24" today={TODAY} {...range} onSelect={() => {}} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
