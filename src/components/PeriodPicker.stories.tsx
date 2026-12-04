import type { Meta, StoryObj } from "@storybook/nextjs-vite";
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
  title: "Period Picker",
  component: PeriodPicker,
  argTypes: {
    view: {
      name: "View",
      options: ["3day", "5day", "week", "month"],
      control: { type: "radio", labels: { "3day": "3 Days", "5day": "5 Days", week: "Week", month: "Month" } },
    },
    selected: { name: "투데이 날짜", control: "text" },
    anchor: { table: { disable: true } },
    today: { table: { disable: true } },
    rangeStart: { table: { disable: true } },
    rangeDays: { table: { disable: true } },
    onSelect: { table: { disable: true } },
    onViewChange: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: { anchor: pointAnchor(40, 40), selected: TODAY, today: TODAY, view: "week", rangeStart: TODAY, rangeDays: 7 },
  render: function Render(args) {
    const [, update] = useArgs();
    const view = args.view as TimelineView;
    const start = viewStart(view, args.selected);
    return (
      <PeriodPicker
        {...args}
        rangeStart={start}
        rangeDays={viewDays(view, start)}
        onSelect={(selected) => update({ selected })}
        onViewChange={(v) => update({ view: v })}
      />
    );
  },
} satisfies Meta<typeof PeriodPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeDays: Story = { name: "View=3 Days", args: { view: "3day" } };
export const FiveDays: Story = { name: "View=5 Days", args: { view: "5day" } };
export const Week: Story = { name: "View=Week" };
export const Month: Story = { name: "View=Month", args: { view: "month" } };
