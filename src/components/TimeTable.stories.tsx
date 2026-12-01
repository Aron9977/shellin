import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY, WEEK_START } from "@/data/sample";
import { addDays, weekStartOf } from "@/lib/schedule";
import { TimeTable } from "./TimeTable";

/**
 * Figma: Time Table (29:64406, Variants=7Days). 현재 시각 선은 Figma와 같게 17:36으로 고정했다. 비우면 실제 시각
 * 스토리에서도 앱처럼 동작한다:
 *   - 요일 헤더 날짜를 누르면 회색 박스(투데이가 보는 날짜)가 옮겨 간다. "오늘" 배지는 오늘에만
 *   - 이전/다음 주, "오늘"(오늘이 든 주면 Disable)
 *   - 스크롤하는 동안만 헤더 아래 그림자·헤더 빛·스크롤 바, 맨 아래면 아래 페이드 없음
 *   - 한 시간 칸 hover·pressed, 타임블록 제목은 블록 높이만큼 줄이고 …
 */
const meta = {
  title: "Time Table",
  component: TimeTable,
  argTypes: {
    weekStart: { name: "주 시작(월)", control: "text" },
    today: { name: "오늘", control: "text" },
    selectedDate: { name: "투데이가 보는 날짜 (회색 박스)", control: "text" },
    now: { name: "현재 시각 (HH:MM)", control: "text" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onPrevWeek: { table: { disable: true } },
    onNextWeek: { table: { disable: true } },
    onToday: { table: { disable: true } },
    onSelectDate: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    weekStart: WEEK_START,
    today: TODAY,
    selectedDate: TODAY,
    now: SAMPLE_NOW,
    categories: CATEGORIES,
    tasks: SAMPLE_TASKS,
  },
  render: function Render(args) {
    const [{ weekStart }, updateArgs] = useArgs<typeof args>();
    return (
      <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
        <TimeTable
          {...args}
          onSelectDate={(date) => updateArgs({ selectedDate: date })}
          onPrevWeek={() => updateArgs({ weekStart: addDays(weekStart, -7) })}
          onNextWeek={() => updateArgs({ weekStart: addDays(weekStart, 7) })}
          onToday={() => updateArgs({ weekStart: weekStartOf(args.today) })}
        />
      </div>
    );
  },
} satisfies Meta<typeof TimeTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = { name: "Variants=7Days" };
/** 투데이가 오늘이 아닌 날을 보고 있을 때: 회색 박스와 "오늘" 배지가 다른 칸 */
export const OtherSelected: Story = { name: "회색 박스가 오늘이 아닐 때", args: { selectedDate: "2026-10-24" } };
export const OtherWeek: Story = { name: "오늘이 없는 주 (오늘 버튼 켜짐)", args: { weekStart: "2026-10-26", now: "09:00" } };
