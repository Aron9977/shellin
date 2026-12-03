import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SettingsPage from "@/app/settings/page";

/**
 * 설정 화면 (/settings). 1차: 화면 구성만 — 저장·실제 동작은 연결하지 않았다.
 * Figma 시안 없이 기존 공용 컴포넌트와 새 컴포넌트(Switch, Select, Menu, Alert)로 조립했다.
 * Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 Figma에 없어서 회색 자리 표시로 둔다.
 * "저장됨" Toast는 화면에 넣지 않고 Toast 스토리("설정: 저장됨")에서만 보여준다.
 */
const meta = {
  title: "Settings",
  component: SettingsPage,
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Settings" };
