import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { TODAY } from "@/data/sample";
import { CalendarSmall } from "./CalendarSmall";

/**
 * Figma: Calendar_Small (57:95669, 이전 이름 Calendar). Variant = Default
 *
 * 날짜 칸은 리소스 Number Button(Calendar_Small/Resource/Number Button)의 이름으로 말한다:
 * - 선택한 날짜(투데이 날짜) = Number Button **Selected=True** (파란 칸 + 빛 번짐)
 * - 오늘 = Number Button **Active=True** (회색 칸). 오늘을 선택하면 Selected=True가 우선
 * - 그 밖의 날짜 = Number Button **Active=False** (칸 없음). 다른 달 날짜는 **Disable=True** (글자 label/alternative)
 *
 * 날짜를 누르면 선택(Selected=True)이 옮겨 가고, 위·아래 화살표로 달을 넘긴다. 다른 달 날짜를 누르면 그 달로 넘어간다.
 * 회색 배경은 타임블록이 보여 주는 기간. 시작일·일수를 바꿔 3·5일·월 기간도 볼 수 있다.
 * 기간 0일: Date Picker(날짜 하나 고르기)처럼 회색 배경 없이 고른 날짜만
 */
const meta = {
  title: "Calendar_Small",
  component: CalendarSmall,
  argTypes: {
    selectedDate: { name: "선택한 날짜 (Number Button Selected=True)", control: "text" },
    today: { name: "오늘 (Number Button Active=True)", control: "text" },
    rangeStart: { name: "기간 시작일 (타임블록)", control: "text" },
    rangeDays: {
      name: "기간 일수",
      options: [0, 3, 5, 7, 31],
      control: { type: "radio", labels: { 0: "0 (Date Picker)", 3: "3일", 5: "5일", 7: "주", 31: "월 (10월)" } },
    },
    onSelectDate: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { selectedDate: "2026-10-24", today: TODAY, rangeStart: "2026-10-19", rangeDays: 7 },
} satisfies Meta<typeof CalendarSmall>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return (
      <div className="w-gnb-control">
        <CalendarSmall {...args} onSelectDate={(date) => updateArgs({ selectedDate: date })} />
      </div>
    );
  },
};

/** 회색 배경(타임블록 기간): 주 7일, 3일, 5일, 월, 없음(Date Picker) (줄을 넘는 기간은 줄마다 나눠 칠한다) */
const RANGES = [
  { label: "Variant=Default, 기간=7일", rangeStart: "2026-10-19", rangeDays: 7 },
  { label: "Variant=Default, 기간=3일 (줄을 넘김)", rangeStart: "2026-10-24", rangeDays: 3 },
  { label: "Variant=Default, 기간=5일", rangeStart: "2026-10-22", rangeDays: 5 },
  { label: "Variant=Default, 기간=월 (타임블록 월 뷰)", rangeStart: "2026-10-01", rangeDays: 31 },
  { label: "Variant=Default, 기간=없음 (Date Picker)", rangeStart: "2026-10-24", rangeDays: 0 },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {RANGES.map(({ label, ...range }) => (
        <VariantCell key={label} label={label}>
          <div className="w-gnb-control">
            <CalendarSmall selectedDate="2026-10-24" today={TODAY} {...range} onSelectDate={() => {}} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
