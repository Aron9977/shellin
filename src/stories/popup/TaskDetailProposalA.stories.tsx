import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TaskDetailProposalA } from "./TaskDetailProposals";
import { createArgs, detailArgs, InHome } from "./taskDetailShared";

/** Task Detail(일정 상세 팝업) 디자인 시안 A — 설명은 TaskDetailProposals.tsx, 채점은 docs/popup-proposals.md */
const meta = {
  title: "Screens/Proposals/Task Detail/A",
  component: TaskDetailProposalA,
  args: detailArgs,
  argTypes: { mode: { name: "Mode", options: ["edit", "create"], control: { type: "radio", labels: { edit: "Edit", create: "Create" } } } },
} satisfies Meta<typeof TaskDetailProposalA>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Edit: Story = { name: "Mode=Edit" };
export const Create: Story = { name: "Mode=Create", args: createArgs };
export const Home: Story = {
  name: "홈 화면에서",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <InHome Detail={TaskDetailProposalA} />,
};
