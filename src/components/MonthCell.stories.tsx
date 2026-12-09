import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { MonthCell } from "./MonthCell";
import { TaskItem } from "./TaskItem";

/**
 * Month Cell (Figma에 아직 없음 → 코드 먼저). Month Grid의 리소스: 월 뷰의 날짜 한 칸.
 * Variant = Default | Drop Target, Active(오늘), Selected(투데이 날짜), Disable(다른 달)
 * 안은 슬롯이다: Task Item(Type=Month)을 넣은 예시. 칸 사이 선은 Month Grid가 그려서 여기서는 보기용 테두리를 둘렀다.
 */
const BOOL = { type: "radio" as const, labels: { true: "True", false: "False" } };
const tf = (v: boolean) => (v ? "True" : "False");

const chips = (
  <>
    <TaskItem type="month" title="아침 산책하며 생각 정리" caption="07:30" color="var(--denotives-yellow)" status="completed" />
    <TaskItem type="month" title="서비스 홈 화면 시안 정리" caption="09:30" color="var(--denotives-violet)" />
    <TaskItem type="month" title="디자인 시스템 토큰 점검" color="var(--denotives-violet)" />
  </>
);

/** 월 뷰 한 칸의 크기 (시간표 너비 / 7, 높이는 보기용) + 보기용 테두리. 칸이 틀의 라운드를 따라가 Drop Target 선이 잘리지 않는다 */
const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-[calc(var(--size-month-chip-h)*7)] w-[calc(var(--layout-timetable-width)/7)] flex-col overflow-clip rounded-md border-[length:var(--size-timecell-border)] border-solid border-timecell-border [&>*]:flex-1 [&>*]:rounded-[inherit]">
    {children}
  </div>
);

const meta = {
  title: "Components/Month Grid/Resource/Month Cell",
  component: MonthCell,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "drop-target"],
      control: { type: "radio", labels: { default: "Default", "drop-target": "Drop Target" } },
    },
    active: { name: "Active", options: [true, false], control: BOOL },
    selected: { name: "Selected", options: [true, false], control: BOOL },
    disable: { name: "Disable", options: [true, false], control: BOOL },
    label: { name: "Label", control: "text" },
    onSelect: { table: { disable: true } },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
    ref: { table: { disable: true } },
  },
  args: { variant: "default", active: false, selected: false, disable: false, label: "22", children: null },
} satisfies Meta<typeof MonthCell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 날짜 숫자나 빈 곳을 누르면 Selected True ↔ False (Controls의 Selected도 같이 바뀐다) */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return (
      <Frame>
        <MonthCell {...args} onSelect={() => updateArgs({ selected: !args.selected })}>
          {chips}
        </MonthCell>
      </Frame>
    );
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
              label={`Variant=Default, Active=${tf(active)}, Selected=${tf(selected)}, Disable=${tf(disable)}`}
            >
              <Frame>
                <MonthCell label="22" active={active} selected={selected} disable={disable}>
                  {chips}
                </MonthCell>
              </Frame>
            </VariantCell>
          )),
        ),
      )}
      {/* 일정을 끌어 이 칸 위에 올렸을 때 */}
      <VariantCell label="Variant=Drop Target, Active=False, Selected=False, Disable=False">
        <Frame>
          <MonthCell label="22" variant="drop-target">
            {chips}
          </MonthCell>
        </Frame>
      </VariantCell>
      {/* 일정이 없는 날 */}
      <VariantCell label="Variant=Default, 일정 없음">
        <Frame>
          <MonthCell label="22" />
        </Frame>
      </VariantCell>
      {/* 일정이 네 개를 넘으면 Month Grid가 "+n"을 넣는다 */}
      <VariantCell label="Variant=Default, 넘침 (+n)">
        <Frame>
          <MonthCell label="22">
            {chips}
            <TaskItem type="month" title="클라이언트 피드백 반영" caption="11:15" color="var(--status-negative)" />
            <span className="px-2xs typo-caption-1-tabular-regular text-label-alternative">+17</span>
          </MonthCell>
        </Frame>
      </VariantCell>
    </VariantGrid>
  ),
};
