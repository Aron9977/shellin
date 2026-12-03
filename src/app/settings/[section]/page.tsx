"use client";

import { notFound, useParams } from "next/navigation";
import { SettingsSection } from "../SettingsSections";
import { findSection } from "../sections";

/** /settings/[section] — 설정 항목 하나의 페이지. 틀(GNB·패널·제목)은 settings/layout.tsx가 그린다 */
export default function SettingsSectionPage() {
  const { section } = useParams<{ section: string }>();
  const found = findSection(section);
  if (!found) notFound();
  return <SettingsSection id={found.id} />;
}
