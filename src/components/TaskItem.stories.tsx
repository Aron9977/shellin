import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import type { TaskStatus } from "@/types/task";
import { TaskItem } from "./TaskItem";

/**
 * Figma: Task Item (16:28898)
 * variant 속성: Type, Status, Interaction / 컴포넌트 속성: name, Time, Favorite, Edge
 * 체크박스를 누르면 Status가 미완료 → 진행중 → 완료로 바뀐다 (스토리에서 보기용. 실제 순서는 PRD에서 정할 것)
 */
const NEXT: Record<TaskStatus, TaskStatus> = {
  not_started: "in_progress",
  in_progress: "completed",
  completed: "not_started",
};

const CATEGORY_COLORS = {
  "primary/normal": "var(--primary-normal)",
  "denotives/violet": "var(--denotives-violet)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "denotives/yellow": "var(--denotives-yellow)",
  "denotives/orange": "var(--denotives-orange)",
};

const meta = {
  title: "Task Item",
  component: TaskItem,
  argTypes: {
    type: {
      name: "Type",
      options: ["inbox", "today", "timeblock"],
      control: { type: "radio", labels: { inbox: "Inbox", today: "Today", timeblock: "Timeblock" } },
    },
    status: {
      name: "Status",
      options: ["not_started", "in_progress", "completed"],
      control: {
        type: "radio",
        labels: { not_started: "Not Started", in_progress: "In Progress", completed: "Completed" },
      },
    },
    interaction: {
      name: "Interaction",
      options: ["default", "hover", "pressed", "focused"],
      control: {
        type: "radio",
        labels: { default: "Default", hover: "Hover", pressed: "Pressed", focused: "Focused" },
      },
    },
    title: { name: "name", control: "text" },
    caption: { name: "Time", control: "text" },
    favorite: { name: "Favorite", control: "boolean" },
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
    onFavoriteToggle: { table: { disable: true } },
  },
  args: {
    type: "today",
    status: "not_started",
    interaction: "default",
    title: "서비스 홈 화면 시안 정리",
    caption: "09:30–11:00 · 홈 시안 2종 정리",
    favorite: false,
    edge: false,
    color: "var(--denotives-violet)",
  },
  render: function Render(args) {
    const [{ status, favorite }, updateArgs] = useArgs();
    const item = (
      <TaskItem
        {...args}
        onStatusClick={() => updateArgs({ status: NEXT[status as TaskStatus] })}
        onFavoriteToggle={() => updateArgs({ favorite: !favorite })}
      />
    );
    return args.type === "timeblock" ? (
      <div className="h-[calc(var(--layout-hour-height)*4)] w-[calc(var(--layout-timetable-width)/7)]">{item}</div>
    ) : (
      <div className="w-today">{item}</div>
    );
  },
} satisfies Meta<typeof TaskItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inbox: Story = { name: "Type=Inbox", args: { type: "inbox", title: "DS 2차 기획안 제출" } };
export const Today: Story = { name: "Type=Today" };
export const TodayCompleted: Story = { name: "Type=Today, Status=Completed", args: { status: "completed" } };
export const Timeblock: Story = {
  name: "Type=Timeblock",
  args: { type: "timeblock", title: "학회지 초안 작성하기", caption: "5:30-8:00", status: "in_progress", favorite: true },
};
/** 드래그 중 손에 들린 모양 (Figma 58:98246). 인박스 행을 끌면 이 모양이 포인터를 따라간다 */
export const InboxPressed: Story = {
  name: "Type=Inbox, Interaction=Pressed",
  args: { type: "inbox", interaction: "pressed", title: "DS 2차 기획안 제출", caption: "프론트팀 민성님" },
};
/** 드래그 중 손에 들린 블록 (Figma 16:39799). 시간표 블록을 끌면 이 모양이 포인터를 따라간다 */
export const TimeblockPressed: Story = {
  name: "Type=Timeblock, Interaction=Pressed",
  args: { type: "timeblock", interaction: "pressed", title: "학회지 초안 작성하기", caption: "5:30-8:00" },
};
/** 투데이 행을 끌 때 손에 들린 모양 (Figma 16:28899) */
export const TodayPressed: Story = {
  name: "Type=Today, Interaction=Pressed",
  args: { interaction: "pressed" },
};
/** 완료한 타임블록: 흐리게 + 제목 취소선 */
export const TimeblockCompleted: Story = {
  name: "Type=Timeblock, Status=Completed",
  args: { type: "timeblock", title: "클라이언트 피드백 반영", caption: "11:15–12:30", status: "completed" },
};
