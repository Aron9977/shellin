"use client";

import { DndContext } from "@dnd-kit/core";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Gnb } from "@/components/Gnb";
import { Divider } from "@/components/ui/Divider";
import { ListCell } from "@/components/ui/ListCell";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { cn } from "@/lib/cn";
import { ALL_STATUSES, allCategories, type CategoryFilter, type StatusFilter } from "@/lib/tasks";
import { findSection, SETTINGS_SECTIONS, type SettingsSectionId } from "./sections";

/**
 * 설정 화면 틀. 앱에서는 settings/layout.tsx가 주소(/settings/[section])와 연결해 쓰고,
 * Storybook에서는 주소 이동 없이 current·onSelectSection으로 항목을 바꾼다. 1차: 화면 구성만, 저장·실제 동작은 연결하지 않는다.
 *   왼쪽 GNB: 아이콘 메뉴는 설정이 Active(캘린더를 누르면 홈). 컨트롤 탭에는 설정 항목 메뉴(계정·화면·카테고리…)
 *   오른쪽 패널: 고른 항목의 제목 + 그 항목의 설정. 패널 너비를 꽉 채운다
 * 항목마다 주소가 따로 있다(/settings/account 등). 설정이 늘면 sections.ts에 항목을 더한다.
 */
export function SettingsShell({
  current: currentId,
  onSelectSection,
  onGoHome,
  children,
}: {
  /** 지금 보고 있는 설정 항목 */
  current?: SettingsSectionId;
  /** 설정 메뉴를 눌렀을 때. 주면 링크 이동 대신 이걸 부른다 (Storybook) */
  onSelectSection?: (id: SettingsSectionId) => void;
  /** GNB 캘린더 아이콘 → 홈 */
  onGoHome?: () => void;
  children: ReactNode;
}) {
  const current = findSection(currentId);
  // GNB 인박스 탭: 홈과 같은 가짜 데이터로 보여 준다. 입력·드래그는 연결하지 않았다 (필터만 이 화면 안에서 바뀐다)
  const inbox = SAMPLE_TASKS.filter((t) => !t.date);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => allCategories(CATEGORIES));

  return (
    <main className="flex h-dvh min-h-[var(--layout-home-height)] min-w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      {/* GNB는 dnd-kit 훅을 쓰므로 DndContext가 필요하다. 이 화면에는 놓을 곳이 없어 끌어도 제자리로 돌아온다 */}
      <DndContext id="settings">
        <Gnb
          inbox={inbox}
          defaultTab="control"
          activeMenu="setting"
          onMenuSelect={(menu) => menu === "calendar" && onGoHome?.()}
          controlPanel={<SettingsMenu current={current?.id} onSelect={onSelectSection} />}
          control={{
            today: TODAY,
            selectedDate: TODAY,
            tasks: SAMPLE_TASKS,
            categories: CATEGORIES,
            statusFilter,
            onStatusFilterChange: setStatusFilter,
            categoryFilter,
            onCategoryFilterChange: setCategoryFilter,
          }}
        />
      </DndContext>
      {/* 오른쪽 패널: 타임 테이블(캘린더) 패널과 같은 틀 — 라운드 radius/2xl, Shadow/Xlarge, 모서리 테두리 빛,
          아래 페이드, 안쪽 흰 그림자. 헤더는 고정이고 내용만 스크롤된다. 내용은 패널 너비를 꽉 채운다(Fill) */}
      <section className="relative isolate flex min-w-0 flex-1 flex-col overflow-clip rounded-2xl bg-background-normal shadow-xlarge">
        {/* Header: 고른 항목의 제목 (타임 테이블 헤더와 같은 글자). 홈으로는 GNB 메뉴로 돌아간다 */}
        <header className="relative z-20 isolate flex items-center overflow-clip bg-background-normal px-md py-sm">
          {/* 왼쪽 위·오른쪽 위 모서리 테두리 빛 (타임 테이블 Header > Gradient 1·2) */}
          <span aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-[var(--size-timetable-corner-tl-h)] w-[var(--size-timetable-corner-tl-w)] bg-[url(/assets/timetable-corner-top-left.svg)] bg-no-repeat" />
          <span aria-hidden className="pointer-events-none absolute top-0 right-0 -z-10 h-[var(--size-timetable-corner-tr-h)] w-[var(--size-timetable-corner-tr-w)] bg-[url(/assets/timetable-corner-top-right.svg)] bg-no-repeat" />
          <h1 className="px-xs typo-headline-medium text-label-strong">{current?.label ?? "설정"}</h1>
        </header>
        <Divider className="opacity-[var(--opacity-28)]" />
        <div className="relative min-h-0 flex-1">
          <div className="h-full overflow-y-auto px-md pt-md pb-[var(--size-timetable-bottom-fade-h)] [scrollbar-width:none]">{children}</div>
          {/* 아래 페이드: 투명 → background/normal (타임 테이블과 같다) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--size-timetable-bottom-fade-h)] bg-linear-to-b from-transparent to-background-normal" />
        </div>
        {/* 왼쪽 아래 모서리 테두리 빛 */}
        <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 z-20 h-[var(--size-timetable-corner-bl-h)] w-[var(--size-timetable-corner-bl-w)] bg-[url(/assets/timetable-corner-bottom-left.svg)] bg-no-repeat" />
        {/* 패널 안쪽 흰 그림자(10%, 흐림 2): 맨 위에 그려 네 변 모두 이어지게 (투데이·타임 테이블과 같다) */}
        <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]" />
      </section>
    </main>
  );
}

/**
 * GNB 컨트롤 탭의 설정 항목 메뉴. 홈 컨트롤 탭의 현황 메뉴와 같은 List Cell 줄(좌우 space/2xs).
 * 지금 보고 있는 항목은 GNB Menu Active와 같은 선택 배경(fill/strong)
 */
function SettingsMenu({ current, onSelect }: { current?: string; onSelect?: (id: SettingsSectionId) => void }) {
  return (
    <nav aria-label="설정 항목" className="flex min-h-0 flex-1 flex-col gap-2xs overflow-y-auto px-2xs pb-xl [scrollbar-width:none]">
      {SETTINGS_SECTIONS.map((s) => {
        const active = s.id === current;
        return (
          <Link
            key={s.id}
            href={`/settings/${s.id}`}
            aria-current={active ? "page" : undefined}
            className="rounded-md outline-none"
            onClick={(e) => {
              if (!onSelect) return;
              e.preventDefault();
              onSelect(s.id);
            }}
          >
            <ListCell
              label={s.label}
              verticalAlign="center"
              className={cn(active && "bg-fill-strong")}
              labelClassName={cn("typo-label-1-medium", active ? "text-label-strong" : "text-label-normal")}
            />
          </Link>
        );
      })}
    </nav>
  );
}
