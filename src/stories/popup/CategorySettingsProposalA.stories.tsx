import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CategorySettingsProposalA } from "./CategorySettingsProposals";
import { SettingsWith } from "./categoryShared";

/** 설정 > 카테고리 디자인 시안 A — 설명은 CategorySettingsProposals.tsx, 채점은 docs/popup-proposals.md */
const meta = {
  title: "Screens/Proposals/Category Settings/A",
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Settings: Story = { name: "설정 화면에서", render: () => <SettingsWith Category={CategorySettingsProposalA} /> };
export const Alone: Story = { name: "카테고리 목록만", parameters: { layout: "padded" }, render: () => <CategorySettingsProposalA /> };
