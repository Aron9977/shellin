import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef } from "react";
import { useState } from "storybook/preview-api";
import { SettingsSection } from "@/app/settings/SettingsSections";
import { SettingsShell } from "@/app/settings/SettingsShell";
import { SETTINGS_SECTIONS, type SettingsSectionId } from "@/app/settings/sections";
import { useTaskStore } from "@/lib/task-store";

/**
 * 설정 화면 (/settings/[section]). 1차: 화면 구성만 — 저장·실제 동작은 연결하지 않았다.
 * 왼쪽 GNB 컨트롤 탭의 설정 항목 메뉴를 누르면 오른쪽 패널이 그 항목으로 바뀐다.
 * Storybook에는 주소 이동이 없어서 항목 전환은 이 스토리 안에서만 한다. GNB 캘린더 아이콘(→ 홈)은 앱에서만 이동한다.
 * Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 Figma에 없어서 회색 자리 표시로 둔다.
 * 카테고리: 컨트롤 "카테고리 추가 입력란"을 켜면 들어오자마자 이름 입력란이 열린 상태(앱의 /settings/category?add=1)를 본다.
 * 휴지통: 컨트롤 "휴지통"으로 일정이 있을 때와 비었을 때를 본다. 더미 일정을 실제로 지워 넣으므로 복원·삭제·비우기가 그대로 동작한다.
 * "저장됨" Toast는 화면에 넣지 않고 Toast 스토리("설정: 저장됨")에서만 보여준다.
 */
const meta = {
  title: "Screens/Settings",
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true } },
} satisfies Meta<SettingsArgs>;

export default meta;

type SettingsArgs = {
  /** 카테고리: "카테고리 추가" 이름 입력란을 연 상태로 */
  addCategory?: boolean;
  /** 휴지통: 일정이 있는지 */
  trash?: "filled" | "empty";
};

const story = (start: SettingsSectionId, extra: Pick<StoryObj<SettingsArgs>, "args" | "argTypes"> = {}): StoryObj<SettingsArgs> => ({
  name: SETTINGS_SECTIONS.find((s) => s.id === start)!.label,
  ...extra,
  render: function Render({ addCategory, trash }) {
    const [current, setCurrent] = useState<SettingsSectionId>(start);
    return (
      <SettingsShell current={current} onSelectSection={setCurrent}>
        {trash && <TrashSeed trash={trash} />}
        <SettingsSection key={current} id={current} addCategory={addCategory} />
      </SettingsShell>
    );
  },
});

/**
 * 휴지통 컨트롤을 일정 데이터에 옮긴다 (화면에는 아무것도 그리지 않는다).
 *   일정 있음: 더미 일정에서 인박스 2개·날짜 있는 일정 2개를 실제로 지워 휴지통에 넣는다 (이미 들어 있으면 그대로)
 *   비어 있음: 휴지통을 비운다
 * 컨트롤을 바꿀 때만 한 번 맞춘다. 그 뒤 화면에서 복원·삭제한 것은 건드리지 않는다
 */
function TrashSeed({ trash }: { trash: "filled" | "empty" }) {
  const { tasks, trash: items, mode, deleteTasks, emptyTrash } = useTaskStore();
  const applied = useRef<string | null>(null);
  useEffect(() => {
    if (mode === "loading" || applied.current === trash) return;
    applied.current = trash;
    if (trash === "empty") emptyTrash();
    else if (items.length === 0) {
      const inbox = tasks.filter((t) => !t.date).slice(0, 2);
      const dated = tasks.filter((t) => t.date).slice(0, 2);
      deleteTasks([...inbox, ...dated].map((t) => t.id));
    }
  });
  return null;
}

export const Account = story("account");
export const Display = story("display");
export const Category = story("category", {
  args: { addCategory: false },
  argTypes: { addCategory: { name: "카테고리 추가 입력란", control: "boolean" } },
});
export const Trash = story("trash", {
  args: { trash: "filled" },
  argTypes: {
    trash: { name: "휴지통", control: { type: "inline-radio", labels: { filled: "일정 있음", empty: "비어 있음" } }, options: ["filled", "empty"] },
  },
});
export const Rules = story("rules");
