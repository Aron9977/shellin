import { useState, type ComponentType } from "react";
import { SettingsSection } from "@/app/settings/SettingsSections";
import { SettingsShell } from "@/app/settings/SettingsShell";
import type { SettingsSectionId } from "@/app/settings/sections";

/** 설정 화면 그대로(GNB + 오른쪽 패널) 띄우고, 카테고리 항목만 시안으로 바꾼다. 다른 항목을 누르면 지금 화면 */
export function SettingsWith({ Category }: { Category: ComponentType }) {
  const [current, setCurrent] = useState<SettingsSectionId>("category");
  return (
    <SettingsShell current={current} onSelectSection={setCurrent}>
      {current === "category" ? <Category /> : <SettingsSection key={current} id={current} />}
    </SettingsShell>
  );
}
