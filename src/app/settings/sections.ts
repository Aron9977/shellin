/**
 * 설정 항목(대제목). GNB 컨트롤 탭의 설정 메뉴와 /settings/[section] 페이지가 이 목록을 함께 쓴다.
 * 설정이 늘어나면 여기에 항목을 더하고 SettingsSections.tsx에 그 페이지 내용을 만든다.
 */
export const SETTINGS_SECTIONS = [
  { id: "account", label: "계정" },
  { id: "display", label: "화면" },
  { id: "category", label: "카테고리" },
  { id: "timetable", label: "시간표" },
  { id: "rules", label: "일정 규칙" },
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]["id"];

export function findSection(id: string | null | undefined) {
  return SETTINGS_SECTIONS.find((s) => s.id === id);
}
