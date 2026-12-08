import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PopupProposalA } from "./PopupProposals";
import { Gallery, ModalDemo, popupArgs, popupArgTypes, VARIANTS } from "./shared";

/** Popup(Alert) 디자인 시안 A — 설명은 PopupProposals.tsx의 PopupProposalA 주석, 채점은 docs/popup-proposals.md */
const meta = {
  title: "Screens/Proposals/Alert/A",
  component: PopupProposalA,
  argTypes: popupArgTypes,
  args: popupArgs,
} satisfies Meta<typeof PopupProposalA>;

export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = { name: "전체 조합", render: (args) => <Gallery Popup={PopupProposalA} base={args} /> };
export const Modal: Story = { name: "실제 사용: 카테고리 삭제 확인", render: (args) => <ModalDemo Popup={PopupProposalA} args={args} /> };
export const SingleAction: Story = { name: VARIANTS[0].name, args: VARIANTS[0].args };
export const SingleActionNegative: Story = { name: VARIANTS[1].name, args: VARIANTS[1].args };
export const DoubleAction: Story = { name: VARIANTS[2].name, args: VARIANTS[2].args };
export const DoubleActionNegative: Story = { name: VARIANTS[3].name, args: VARIANTS[3].args };
export const DoubleActionVertical: Story = { name: VARIANTS[4].name, args: VARIANTS[4].args };
export const DoubleActionNegativeVertical: Story = { name: VARIANTS[5].name, args: VARIANTS[5].args };
