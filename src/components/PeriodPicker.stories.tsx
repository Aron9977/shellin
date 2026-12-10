import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, AnchoredCell, VariantGrid, floatingDocs } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { TODAY } from "@/data/sample";
import { viewDays, viewStart, type TimelineView } from "@/lib/schedule";
import { PeriodPicker } from "./PeriodPicker";
import { pointAnchor } from "./ui/Popover";

/**
 * Period Picker (2026-12-04, Figma에 아직 없음). 타임블록 캘린더 버튼을 누르면 뜬다.
 * 보기(3일·5일·주·월)를 바꾸거나 날짜를 누르면 회색 기간이 따라 바뀐다
 */
const meta = {
  title: "Compositions/Timeblock Panel/Resource/Period Picker",
  component: PeriodPicker,
  argTypes: {
    view: {
      name: "View",
      options: ["3day", "5day", "week", "month"],
      control: { type: "radio", labels: { "3day": "3 Days", "5day": "5 Days", week: "Week", month: "Month" } },
    },
    selectedDate: { name: "투데이 날짜", control: "text" },
    anchor: { table: { disable: true } },
    today: { table: { disable: true } },
    rangeStart: { table: { disable: true } },
    rangeDays: { table: { disable: true } },
    onSelectDate: { table: { disable: true } },
    onViewChange: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: { anchor: pointAnchor(40, 40), selectedDate: TODAY, today: TODAY, view: "week", rangeStart: TODAY, rangeDays: 7 },
} satisfies Meta<typeof PeriodPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  parameters: floatingDocs(400),
  render: function Render(args) {
    const [, update] = useArgs();
    const view = args.view as TimelineView;
    const start = viewStart(view, args.selectedDate);
    return (
      <PeriodPicker
        {...args}
        rangeStart={start}
        rangeDays={viewDays(view, start)}
        onSelectDate={(selectedDate) => update({ selectedDate })}
        onViewChange={(v) => update({ view: v })}
      />
    );
  },
};

const VIEWS = [
  ["3day", "3 Days"],
  ["5day", "5 Days"],
  ["week", "Week"],
  ["month", "Month"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: { ...ALL_VARIANTS_PARAMETERS, ...floatingDocs(520) },
  render: () => (
    <VariantGrid columns={4}>
      {VIEWS.map(([view, name]) => {
        const start = viewStart(view, TODAY);
        return (
          <AnchoredCell key={view} label={`View=${name}`} className="h-[var(--size-menu-max-h)] w-[var(--size-period-picker-w)]">
            {(anchor) => (
              <PeriodPicker
                anchor={anchor}
                selectedDate={TODAY}
                today={TODAY}
                view={view}
                rangeStart={start}
                rangeDays={viewDays(view, start)}
                onSelectDate={() => {}}
                onViewChange={() => {}}
                onClose={() => {}}
              />
            )}
          </AnchoredCell>
        );
      })}
    </VariantGrid>
  ),
};
