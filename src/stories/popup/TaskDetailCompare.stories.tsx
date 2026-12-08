import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TaskDetailProposalA, TaskDetailProposalB, TaskDetailProposalC } from "./TaskDetailProposals";
import { CompareDetails, CURRENT, detailArgs } from "./taskDetailShared";

/** 지금 Task Detail과 시안 A·B·C를 같은 일정으로 나란히 (채점용) */
const meta = {
  title: "Screens/Proposals/Task Detail/Compare",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const SideBySide: Story = {
  name: "지금 vs 시안 A·B·C",
  render: () => (
    <CompareDetails
      args={detailArgs}
      columns={[CURRENT, ["시안 A · 정돈", TaskDetailProposalA], ["시안 B · 속성 목록", TaskDetailProposalB], ["시안 C · 요약 + 2열 폼", TaskDetailProposalC]]}
    />
  ),
};
