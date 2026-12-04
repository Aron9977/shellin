import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORIES, TODAY } from "@/data/sample";
import { TaskDetail } from "./TaskDetail";
import { pointAnchor } from "./ui/Popover";

/**
 * Task Detail (2026-12-04, Figma에 아직 없음). 일정 상세 팝업. Mode = Edit | Create
 * 제목·설명·중요·상태·카테고리·날짜·시간(15분)·마감·메모를 고치고 저장한다. 앱에서는 일정을 누르면 그 옆에 뜬다
 */
const meta = {
  title: "Task Detail",
  component: TaskDetail,
  argTypes: {
    mode: { name: "Mode", options: ["edit", "create"], control: { type: "radio", labels: { edit: "Edit", create: "Create" } } },
    task: { table: { disable: true } },
    categories: { table: { disable: true } },
    anchor: { table: { disable: true } },
    placement: { table: { disable: true } },
    onSave: { table: { disable: true } },
    onDelete: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: {
    mode: "edit",
    anchor: pointAnchor(40, 40),
    categories: CATEGORIES,
    onDelete: () => {},
    task: {
      title: "인터랙션 과제 발표 준비",
      description: "발표 자료와 시연 준비",
      categoryId: "study",
      status: "in_progress",
      isStarred: true,
      date: TODAY,
      startTime: "15:15",
      endTime: "16:30",
      dueDate: "2026-10-24",
      memo: "시연 영상 백업해 두기\n질문 예상 3개",
    },
  },
} satisfies Meta<typeof TaskDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Edit: Story = { name: "Mode=Edit" };
export const Create: Story = {
  name: "Mode=Create",
  args: { mode: "create", task: { title: "", status: "not_started", isStarred: false, date: TODAY, categoryId: "work" } },
};
