import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SettingsLayout from "@/app/settings/layout";
import { SettingsSection } from "@/app/settings/SettingsSections";
import { SETTINGS_SECTIONS, type SettingsSectionId } from "@/app/settings/sections";

/**
 * 설정 화면 (/settings/[section]). 1차: 화면 구성만 — 저장·실제 동작은 연결하지 않았다.
 * 왼쪽 GNB 컨트롤 탭에 설정 항목 메뉴(계정·화면·카테고리·시간표·일정 규칙)가 있고, 오른쪽 패널에 고른 항목이 나온다.
 * Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 Figma에 없어서 회색 자리 표시로 둔다.
 * "저장됨" Toast는 화면에 넣지 않고 Toast 스토리("설정: 저장됨")에서만 보여준다.
 */
const meta = {
  title: "Settings",
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (id: SettingsSectionId): Story => ({
  name: SETTINGS_SECTIONS.find((s) => s.id === id)!.label,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: `/settings/${id}`, segments: [id] } } },
  render: () => (
    <SettingsLayout>
      <SettingsSection id={id} />
    </SettingsLayout>
  ),
});

export const Account = story("account");
export const Display = story("display");
export const Category = story("category");
export const Timetable = story("timetable");
export const Rules = story("rules");
