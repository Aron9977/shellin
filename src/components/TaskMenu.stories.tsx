import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TaskMenu } from "./TaskMenu";
import { pointAnchor } from "./ui/Popover";

/** Task Menu (2026-12-04, Figma에 아직 없음). 일정을 우클릭하면 뜨는 메뉴: 수정, 삭제 */
const meta = {
  title: "Task Menu",
  component: TaskMenu,
  argTypes: {
    title: { name: "일정 제목", control: "text" },
    anchor: { table: { disable: true } },
    onSelect: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: { anchor: pointAnchor(80, 80), title: "케이크 예약" },
} satisfies Meta<typeof TaskMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };
