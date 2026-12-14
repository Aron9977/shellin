import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import type { TaskStatus } from "@/types/task";
import { TaskItem } from "./TaskItem";

/**
 * Figma: Task Item (16:28898)
 * variant 속성: Type, Status, Interaction / 컴포넌트 속성: name, Time, Favorite, Edge
 * 체크박스를 누르면 Status가 미완료 → 진행중 → 완료로 바뀐다 (스토리에서 보기용. 실제 순서는 PRD에서 정할 것)
 *
 * Interaction이 실제 화면에서 나오는 때 (투데이·GNB 인박스·타임블록 모두 같다)
 *   Default: 평소
 *   Hover: 마우스를 올렸을 때 (실제 마우스 상태를 따른다. 더보기와 빈 별이 나타난다)
 *   Pressed: 끌고 있을 때 마우스를 따라다니는 일정 (DragOverlay)
 *   Focused: 끄는 동안 제자리에 남은 원래 일정, Task Detail·Task Menu가 떠 있는 일정
 * Task Item 상태가 아닌 것
 *   더블클릭 제목 고치기: Task Item 대신 TextField(Underline)가 그 자리에 나온다
 *   놓을 자리 표시: Inbox Row Drop Target, 빈 자리는 Today Row·Inbox Row Empty
 *   누르기만 하고 끌기 전: 따로 정한 모양 없음
 */
const INTERACTION_DESCRIPTION =
  "Default: 평소 · Hover: 마우스를 올렸을 때 · Pressed: 끌고 있을 때 마우스를 따라다니는 일정 · Focused: 끄는 동안 제자리에 남은 원래 일정, Task Detail·Task Menu가 떠 있는 일정";

const NEXT: Record<TaskStatus, TaskStatus> = {
  not_started: "in_progress",
  in_progress: "completed",
  completed: "not_started",
};

/** 카테고리 색 8개 (src/lib/tasks.ts CATEGORY_COLORS 순서) */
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

const meta = {
  title: "Components/Task Item",
  component: TaskItem,
  argTypes: {
    type: {
      name: "Type",
      options: ["inbox", "today", "timeblock", "month"],
      control: { type: "radio", labels: { inbox: "Inbox", today: "Today", timeblock: "Timeblock", month: "Month" } },
    },
    status: {
      name: "Status",
      // Type=Inbox에는 Status가 없다 (체크박스가 없는 행)
      if: { arg: "type", neq: "inbox" },
      options: ["not_started", "in_progress", "completed"],
      control: {
        type: "radio",
        labels: { not_started: "Not Started", in_progress: "In Progress", completed: "Completed" },
      },
    },
    interaction: {
      name: "Interaction",
      description: INTERACTION_DESCRIPTION,
      options: ["default", "hover", "pressed", "focused"],
      control: {
        type: "radio",
        labels: { default: "Default", hover: "Hover", pressed: "Pressed", focused: "Focused" },
      },
    },
    title: { name: "name", control: "text" },
    caption: { name: "Time", control: "text" },
    favorite: { name: "Favorite", control: "boolean" },
    showFavorite: { name: "Show Favorite (별 버튼 보이기, Type=Today)", control: "boolean" },
    selectable: { name: "Selectable (선택 모드의 Checkbox, Type=Inbox)", control: "boolean", if: { arg: "type", eq: "inbox" } },
    selected: { name: "┗ Selected", control: "boolean", if: { arg: "selectable" } },
    onSelect: { table: { disable: true } },
    edge: { name: "Edge (Timeblock)", control: "boolean" },
    color: {
      name: "카테고리 색 (시맨틱 컬러)",
      options: Object.values(CATEGORY_COLORS),
      control: {
        type: "select",
        labels: Object.fromEntries(Object.entries(CATEGORY_COLORS).map(([k, v]) => [v, k])),
      },
    },
    onStatusClick: { table: { disable: true } },
    onFavoriteChange: { table: { disable: true } },
  },
  args: {
    type: "today",
    status: "not_started",
    interaction: "default",
    title: "서비스 홈 화면 시안 정리",
    caption: "09:30–11:00 · 홈 시안 2종 정리",
    favorite: false,
    showFavorite: true,
    selectable: false,
    selected: false,
    edge: false,
    color: "var(--denotives-violet)",
  },
} satisfies Meta<typeof TaskItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 월 뷰 한 칸의 너비: Type=Month가 Month Cell 안에 놓였을 때 (Fill, 제목 Truncate) */
function MonthCellFrame({ children }: { children: React.ReactNode }) {
  return <div className="flex w-[calc(var(--layout-timetable-width)/7)] flex-col">{children}</div>;
}

/** 놓을 자리: Timeblock은 시간표 칸 크기, Month는 글자 길이만큼, 나머지는 투데이 너비 */
function Frame({ type, children }: { type: string; children: React.ReactNode }) {
  return type === "timeblock" ? (
    <div className="h-[calc(var(--layout-hour-height)*2)] w-[calc(var(--layout-timetable-width)/7)]">{children}</div>
  ) : type === "month" ? (
    // 혼자 두면 글자 길이만큼 늘어난다 (Hug). Month Cell 안에서는 칸 너비를 채우고 제목이 말줄임된다 (아래 MonthCellFrame)
    <div className="flex w-fit">{children}</div>
  ) : (
    <div className="w-today">{children}</div>
  );
}

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [{ status, favorite, selected }, updateArgs] = useArgs();
    const item = (
      <TaskItem
        {...args}
        onStatusClick={() => updateArgs({ status: NEXT[status as TaskStatus] })}
        onFavoriteChange={() => updateArgs({ favorite: !favorite })}
        onSelect={() => updateArgs({ selected: !selected })}
      />
    );
    return <Frame type={args.type ?? "today"}>{item}</Frame>;
  },
};

const TYPES = [
  { type: "inbox", name: "Inbox", title: "DS 2차 기획안 제출", caption: "프론트팀 민성님" },
  { type: "today", name: "Today", title: "서비스 홈 화면 시안 정리", caption: "09:30–11:00 · 홈 시안 2종 정리" },
  { type: "timeblock", name: "Timeblock", title: "학회지 초안 작성하기", caption: "5:30-8:00" },
  { type: "month", name: "Month", title: "서비스 홈 화면 시안 정리", caption: "09:30" },
] as const;
const STATUSES = [
  ["not_started", "Not Started"],
  ["in_progress", "In Progress"],
  ["completed", "Completed"],
] as const;
const INTERACTIONS = [
  ["default", "Default"],
  ["hover", "Hover"],
  ["pressed", "Pressed"],
  ["focused", "Focused"],
] as const;

/** 줄: Type × Status, 칸: Interaction (Inbox는 Status가 없어 4개, Today·Timeblock 24개) + 카테고리 색 8개 (Today 체크박스·Timeblock 블록) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={INTERACTIONS.length}>
      {TYPES.flatMap(({ type, name, title, caption }) =>
        // Inbox는 Status가 없다: Not Started 한 줄만, 라벨에도 Status를 적지 않는다
        (type === "inbox" ? STATUSES.slice(0, 1) : STATUSES).flatMap(([status, statusName]) =>
          INTERACTIONS.map(([interaction, interactionName]) => (
            <VariantCell
              key={type + status + interaction}
              label={
                type === "inbox"
                  ? `Type=${name}, Interaction=${interactionName}`
                  : `Type=${name}, Status=${statusName}, Interaction=${interactionName}`
              }
            >
              <Frame type={type}>
                <TaskItem
                  type={type}
                  status={status}
                  interaction={interaction}
                  title={title}
                  caption={caption}
                  color="var(--denotives-violet)"
                />
              </Frame>
            </VariantCell>
          )),
        ),
      )}
      {/* Selectable=True: 인박스 선택 모드의 행. Leading Content에 Checkbox, 더보기 버튼 없음 (2026-12-14) */}
      {([false, true] as const).map((selected) => (
        <VariantCell key={`selectable-${selected}`} label={`Type=Inbox, Selectable=True, Selected=${selected ? "True" : "False"}`}>
          <Frame type="inbox">
            <TaskItem type="inbox" selectable selected={selected} title="DS 2차 기획안 제출" caption="D-2 · 프론트팀 민성님" />
          </Frame>
        </VariantCell>
      ))}
      {/* Show Favorite=False: 별 버튼 자리를 비운다 (GNB 현황 목록 "중요 일정"의 행) */}
      {([false, true] as const).map((favorite) => (
        <VariantCell key={`no-favorite-${favorite}`} label={`Type=Today, Favorite=${favorite ? "True" : "False"}, Show Favorite=False`}>
          <Frame type="today">
            <TaskItem
              type="today"
              title="서비스 홈 화면 시안 정리"
              caption="09:30–11:00 · 홈 시안 2종 정리"
              favorite={favorite}
              showFavorite={false}
              color="var(--denotives-violet)"
            />
          </Frame>
        </VariantCell>
      ))}
      {/* Type=Month가 Month Cell 안에 놓였을 때: 칸 너비를 채우고(Fill) 제목은 말줄임(Truncate) */}
      {STATUSES.map(([status, statusName]) => (
        <VariantCell key={`month-cell-${status}`} label={`Type=Month, Status=${statusName}, Month Cell 안 (Fill, 제목 Truncate)`}>
          <MonthCellFrame>
            <TaskItem type="month" status={status} title="서비스 홈 화면 시안 정리" caption="09:30" color="var(--denotives-violet)" />
          </MonthCellFrame>
        </VariantCell>
      ))}
      {(["today", "timeblock", "month"] as const).flatMap((type) =>
        Object.entries(CATEGORY_COLORS).map(([name, color]) => {
          const t = TYPES.find((x) => x.type === type)!;
          return (
            <VariantCell key={type + name} label={`Type=${t.name}, Status=In Progress, Color=${name}`}>
              <Frame type={type}>
                <TaskItem type={type} status="in_progress" interaction="default" title={t.title} caption={t.caption} color={color} />
              </Frame>
            </VariantCell>
          );
        }),
      )}
    </VariantGrid>
  ),
};
