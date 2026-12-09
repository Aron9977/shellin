import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { MonthChip } from "./MonthChip";

/**
 * Month Chip (Figma에 아직 없음 → 코드 먼저). Month Grid의 리소스: 날짜 칸(Month Cell) 안의 일정 한 줄.
 * Status = Not Started | In Progress | Completed, Interaction = Default | Focused | Pressed
 * Not Started와 In Progress는 모양이 같다. 시간이 없는 일정은 Time이 없다.
 */
/** 카테고리 색 8개 (Task Item 스토리와 같은 목록) */
const CATEGORY_COLORS = {
  "denotives/violet": "var(--denotives-violet)",
  "primary/normal": "var(--primary-normal)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "status/positive": "var(--status-positive)",
  "denotives/yellow": "var(--denotives-yellow)",
  "denotives/orange": "var(--denotives-orange)",
  "status/negative": "var(--status-negative)",
  "denotives/light brown": "var(--denotives-light-brown)",
};

const STATUSES = [
  ["not_started", "Not Started"],
  ["in_progress", "In Progress"],
  ["completed", "Completed"],
] as const;
const INTERACTIONS = [
  ["default", "Default"],
  ["focused", "Focused"],
  ["pressed", "Pressed"],
] as const;

/** 월 뷰 한 칸의 너비 (시간표 너비 / 7) */
const CELL_WIDTH = "w-[calc(var(--layout-timetable-width)/7)]";

const meta = {
  title: "Components/Month Grid/Resource/Month Chip",
  component: MonthChip,
  argTypes: {
    status: {
      name: "Status",
      options: STATUSES.map(([value]) => value),
      control: { type: "radio", labels: Object.fromEntries(STATUSES) },
    },
    interaction: {
      name: "Interaction",
      options: INTERACTIONS.map(([value]) => value),
      control: { type: "radio", labels: Object.fromEntries(INTERACTIONS) },
    },
    title: { name: "Title", control: "text" },
    time: { name: "Time", control: "text" },
    color: {
      name: "카테고리 색 (시맨틱 컬러)",
      options: Object.values(CATEGORY_COLORS),
      control: {
        type: "select",
        labels: Object.fromEntries(Object.entries(CATEGORY_COLORS).map(([k, v]) => [v, k])),
      },
    },
    ref: { table: { disable: true } },
  },
  args: {
    status: "not_started",
    interaction: "default",
    title: "서비스 홈 화면 시안 정리",
    time: "09:30",
    color: "var(--denotives-violet)",
  },
  render: (args) => (
    <div className={`flex flex-col ${CELL_WIDTH}`}>
      <MonthChip {...args} />
    </div>
  ),
} satisfies Meta<typeof MonthChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {STATUSES.flatMap(([status, statusName]) =>
        INTERACTIONS.map(([interaction, interactionName]) => (
          <VariantCell key={status + interaction} label={`Status=${statusName}, Interaction=${interactionName}`}>
            <div className={`flex flex-col ${CELL_WIDTH}`}>
              <MonthChip
                status={status}
                interaction={interaction}
                title="서비스 홈 화면 시안 정리"
                time="09:30"
                color="var(--denotives-violet)"
              />
            </div>
          </VariantCell>
        )),
      )}
      {/* 시간이 없는 일정: Time 없이 색 점 + 제목 */}
      <VariantCell label="Status=Not Started, Time 없음">
        <div className={`flex flex-col ${CELL_WIDTH}`}>
          <MonthChip title="디자인 시스템 토큰 점검" color="var(--denotives-violet)" />
        </div>
      </VariantCell>
      {/* 카테고리가 없는 일정: 색 점 label/assistive (기본값) */}
      <VariantCell label="Status=Not Started, 카테고리 없음">
        <div className={`flex flex-col ${CELL_WIDTH}`}>
          <MonthChip title="인박스에서 옮긴 일정" time="14:00" />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
