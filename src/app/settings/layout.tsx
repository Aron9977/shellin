"use client";

import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { findSection } from "./sections";
import { SettingsShell } from "./SettingsShell";

/**
 * 설정 화면 (/settings/*). 틀은 SettingsShell. 여기서는 주소와 연결만 한다:
 *   지금 항목 = 주소의 [section], 설정 메뉴 = /settings/[section] 링크, GNB 캘린더 아이콘 = 홈(/)
 */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  return (
    <SettingsShell current={findSection(segment)?.id} onGoHome={() => router.push("/")}>
      {children}
    </SettingsShell>
  );
}
