import type { Meta, StoryObj } from "@storybook/nextjs-vite";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다 (섞으면 다시 그릴 때 오류)
import { useArgs, useState } from "storybook/preview-api";
import { DragHarness } from "../../.storybook/DragHarness";
import { CATEGORIES, SAMPLE_NOW, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { shiftView, viewStart, type TimelineView } from "@/lib/schedule";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TimeblockPanel } from "./TimeblockPanel";

/**
 * Figma: Time Table (29:64406, Variants=7Days). View (2026-12-04) = 3 Days | 5 Days | Week | Month
 * 현재 시각 선은 Figma와 같게 17:36으로 고정했다. 비우면 실제 시각
 * Default에서도 앱처럼 동작한다:
 *   - 헤더의 캘린더 버튼(Period Picker)으로 보기를 바꾸고, 이전·다음은 보기 길이만큼 옮긴다
 *   - 한 시간 칸을 누르면 그 시각에 일정을 만드는 Task Detail이 옆에 뜬다 (그 자리는 진한 테두리)
 *   - All day: 종일 줄을 켜고 끈다 (기본 꺼짐)
 *   - 요일 헤더 날짜를 누르면 회색 박스(투데이가 보는 날짜)가 옮겨 간다. "오늘" 배지는 오늘에만
 *   - "오늘"(오늘이 든 기간이면 Disable). 올해가 아닌 기간이면 헤더 앞에 연도
 *   - 스크롤하는 동안만 헤더 아래 그림자·헤더 빛·스크롤 바, 맨 아래면 아래 페이드 없음
 *   - 한 시간 칸 hover·pressed, 타임블록 제목은 블록 높이만큼 줄이고 …, 완료한 일정은 흐리게 + 취소선
 *   - 블록 끌기: 손에 든 블록(Timeblock Pressed)은 커서를 따라가고, 놓일 자리는 블록 크기 그대로 진한 테두리 + 15분 구분선.
 *     잡은 곳을 유지한 채 15분 단위로 정해지고, 길이는 그대로
 *   - Option(Mac)·Alt(Windows)를 누른 채 놓으면 복사
 *   - 블록 아래 끝을 끌어 길이 조절 (15분 단위, 최소 15분). 그동안 그 날짜 열만 15분 구분선
 */
const meta = {
  title: "Compositions/Timeblock Panel",
  component: TimeblockPanel,
  argTypes: {
    view: {
      name: "View",
      options: ["3day", "5day", "week", "month"],
      control: { type: "radio", labels: { "3day": "3 Days", "5day": "5 Days", week: "Week", month: "Month" } },
    },
    weekStart: { name: "기간 첫날", control: "text" },
    today: { name: "오늘", control: "text" },
    selectedDate: { name: "투데이가 보는 날짜 (회색 박스)", control: "text" },
    allDay: { name: "All day (종일 줄)", control: "boolean" },
    now: { name: "현재 시각 (HH:MM)", control: "text" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onViewChange: { table: { disable: true } },
    onPickDate: { table: { disable: true } },
    onPrevWeek: { table: { disable: true } },
    onNextWeek: { table: { disable: true } },
    onToday: { table: { disable: true } },
    onSelectDate: { table: { disable: true } },
    onResizeTask: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    view: "week",
    weekStart: viewStart("week", TODAY),
    today: TODAY,
    selectedDate: TODAY,
    allDay: false,
    now: SAMPLE_NOW,
    categories: CATEGORIES,
    tasks: SAMPLE_TASKS,
  },
} satisfies Meta<typeof TimeblockPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, update] = useArgs<typeof args>();
    const view = (args.view ?? "week") as TimelineView;
    const pick = (date: string) => update({ selectedDate: date, weekStart: viewStart(view, date) });
    // 옮기기·복사·길이 조절이 남도록 일정을 스토리 안에 둔다
    const [tasks, setTasks] = useState(args.tasks);
    return (
      <DragHarness setTasks={setTasks} todayDate={args.selectedDate ?? args.today}>
        <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
          <TimeblockPanel
            {...args}
            tasks={tasks}
            onResizeTask={(id, endTime) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, endTime } : t)))}
            onViewChange={(v) => update({ view: v, weekStart: viewStart(v, args.selectedDate ?? TODAY) })}
            onPickDate={pick}
            onSelectDate={pick}
            onPrevWeek={() => update({ weekStart: shiftView(view, args.weekStart, -1) })}
            onNextWeek={() => update({ weekStart: shiftView(view, args.weekStart, 1) })}
            onToday={() => update({ weekStart: viewStart(view, TODAY) })}
          />
        </div>
      </DragHarness>
    );
  },
};

const VIEWS = [
  ["3day", "3 Days"],
  ["5day", "5 Days"],
  ["week", "Week (Variants=7Days)"],
  ["month", "Month"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {VIEWS.map(([view, name]) => (
        <VariantCell key={view} label={`View=${name}`}>
          <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
            <TimeblockPanel
              view={view}
              weekStart={viewStart(view, TODAY)}
              today={TODAY}
              selectedDate={TODAY}
              now={SAMPLE_NOW}
              categories={CATEGORIES}
              tasks={SAMPLE_TASKS}
            />
          </div>
        </VariantCell>
      ))}
      <VariantCell label="View=Week (Variants=7Days), All day=True">
        <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-timetable">
          <TimeblockPanel
            view="week"
            allDay
            weekStart={viewStart("week", TODAY)}
            today={TODAY}
            selectedDate={TODAY}
            now={SAMPLE_NOW}
            categories={CATEGORIES}
            tasks={SAMPLE_TASKS}
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
