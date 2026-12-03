import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "storybook/preview-api";
import { SettingsSection } from "@/app/settings/SettingsSections";
import { SettingsShell } from "@/app/settings/SettingsShell";
import { SETTINGS_SECTIONS, type SettingsSectionId } from "@/app/settings/sections";

/**
 * 설정 화면 (/settings/[section]). 1차: 화면 구성만 — 저장·실제 동작은 연결하지 않았다.
 * 왼쪽 GNB 컨트롤 탭의 설정 항목 메뉴를 누르면 오른쪽 패널이 그 항목으로 바뀐다.
 * Storybook에는 주소 이동이 없어서 항목 전환은 이 스토리 안에서만 한다. GNB 캘린더 아이콘(→ 홈)은 앱에서만 이동한다.
 * Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 Figma에 없어서 회색 자리 표시로 둔다.
 * "저장됨" Toast는 화면에 넣지 않고 Toast 스토리("설정: 저장됨")에서만 보여준다.
 */
const meta = {
  title: "Settings",
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (start: SettingsSectionId): Story => ({
  name: SETTINGS_SECTIONS.find((s) => s.id === start)!.label,
  render: function Render() {
    const [current, setCurrent] = useState<SettingsSectionId>(start);
    return (
      <SettingsShell current={current} onSelectSection={setCurrent}>
        <SettingsSection key={current} id={current} />
      </SettingsShell>
    );
  },
});

export const Account = story("account");
export const Display = story("display");
export const Category = story("category");
export const Timetable = story("timetable");
export const Rules = story("rules");
