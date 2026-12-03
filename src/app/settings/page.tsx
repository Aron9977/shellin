"use client";

import { DndContext } from "@dnd-kit/core";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Gnb } from "@/components/Gnb";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { Divider } from "@/components/ui/Divider";
import { IconButton } from "@/components/ui/IconButton";
import { ListCell } from "@/components/ui/ListCell";
import { Menu } from "@/components/ui/Menu";
import { ResourceButton } from "@/components/ui/ResourceButton";
import { ResourceCheckbox } from "@/components/ui/ResourceCheckbox";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { SolidButton } from "@/components/ui/SolidButton";
import { Switch } from "@/components/ui/Switch";
import { TextButton } from "@/components/ui/TextButton";
import { TextField } from "@/components/ui/TextField";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { ALL_STATUSES, allCategories, type CategoryFilter, type StatusFilter } from "@/lib/tasks";

/**
 * 설정 화면 (/settings) — 1차: 화면 구성만. 저장·실제 동작(테마 전환, 이월 끄기 등)은 연결하지 않는다.
 * 값은 이 화면 안에서만 바뀌고 새로고침하면 처음으로 돌아간다.
 * Figma에 아직 없는 Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 회색 자리 표시(Placeholder)로 둔다.
 * GNB 설정 아이콘과는 연결하지 않았다. 주소(/settings)로만 들어온다.
 */

const TIME_RANGES = [
  { value: "06-02", label: "06:00 – 다음 날 02:00", caption: "기본" },
  { value: "07-24", label: "07:00 – 24:00" },
  { value: "00-24", label: "00:00 – 24:00" },
];

type Confirm = { kind: "delete"; categoryId: string } | { kind: "logout" } | null;

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("사용자");
  /** 닉네임을 고치는 중이면 입력 중인 글자, 아니면 null */
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const saveName = () => {
    if (nameDraft?.trim()) setName(nameDraft.trim());
    setNameDraft(null);
  };
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [weekStart, setWeekStart] = useState<"mon" | "sun">("mon");
  const [timeRange, setTimeRange] = useState("06-02");
  const [carryOver, setCarryOver] = useState(true);
  const [completedLast, setCompletedLast] = useState(true);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // GNB: 홈과 같은 가짜 데이터로 보여 준다. 인박스 입력·드래그는 이 화면에서 연결하지 않았다 (필터만 이 화면 안에서 바뀐다)
  const inbox = SAMPLE_TASKS.filter((t) => !t.date);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => allCategories(CATEGORIES));

  // 카테고리 더보기 메뉴: 바깥을 누르면 닫는다
  useEffect(() => {
    if (!menuFor) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuFor(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuFor]);

  const deleting = confirm?.kind === "delete" ? CATEGORIES.find((c) => c.id === confirm.categoryId) : undefined;

  return (
    // 홈과 같은 틀: 왼쪽 GNB, 오른쪽 남는 공간은 컨테이너(패널)이고 설정 내용은 그 너비를 꽉 채운다
    <main className="flex h-dvh min-h-[var(--layout-home-height)] min-w-[var(--layout-home-width)] gap-panel-gap bg-background-alternative p-panel-gap">
      {/* GNB는 dnd-kit 훅을 쓰므로 DndContext가 필요하다. 이 화면에는 놓을 곳이 없어 끌어도 제자리로 돌아온다 */}
      <DndContext id="settings">
      <Gnb
        inbox={inbox}
        // 아이콘 메뉴: 설정 화면은 설정이 Active. 캘린더를 누르면 홈으로 돌아간다
        activeMenu="setting"
        onMenuSelect={(menu) => menu === "calendar" && router.push("/")}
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
      <div className="flex min-w-0 flex-1 overflow-y-auto rounded-2xl bg-background-normal shadow-xlarge [scrollbar-width:none]">
      {/* 설정 내용은 패널 너비를 꽉 채운다(Fill). 창 크기에 따라 함께 줄고 는다 */}
      <section className="flex h-fit w-full min-w-0 flex-col">
        {/* Header: 제목만 (투데이·타임테이블 헤더와 같은 글자). 홈으로는 GNB 메뉴로 돌아간다.
            뒤로가기는 설정 안에서 두 단계로 들어가는 화면이 생기면 그때 넣는다. 제목 왼쪽은 섹션 제목과 맞춘다 */}
        <header className="flex items-center px-md py-sm">
          <h1 className="px-xs typo-headline-medium text-label-strong">설정</h1>
        </header>
        <Divider className="opacity-[var(--opacity-28)]" />

        <div className="flex flex-col gap-xl py-xl">
          <Section title="계정">
            <Row label="프로필">
              <Avatar />
            </Row>
            {/* 닉네임: 평소에는 글자 + "변경" 버튼. 변경을 누르면 TextField로 바뀐다.
                Enter·"완료"로 바꾸고(비어 있으면 그대로 둔다), Esc로 취소한다 */}
            <Row label="닉네임">
              {nameDraft === null ? (
                <>
                  <span className="typo-label-1-regular text-label-normal">{name}</span>
                  <SolidButton onClick={() => setNameDraft(name)}>변경</SolidButton>
                </>
              ) : (
                <>
                  <div className="w-today">
                    <TextField
                      label="닉네임"
                      autoFocus
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        // 한글 입력 중(조합 중)의 Enter는 글자 확정이라 건너뛴다
                        if (e.key === "Enter" && !e.nativeEvent.isComposing) saveName();
                        if (e.key === "Escape") setNameDraft(null);
                      }}
                    />
                  </div>
                  <SolidButton onClick={saveName}>완료</SolidButton>
                </>
              )}
            </Row>
            <Row label="로그아웃">
              {/* Solid Button Variant=Negative, Size=Small (Figma 7:14419). 코드 SolidButton에는 Assistive만 있고
                  기존 파일은 고치지 않기로 해서 Figma 레이어를 여기서 그린다:
                  높이 32, 좌우 space/sm, 라운드 radius/lg, fill/normal + 배경 흐림(iOS/Materials/Chrome), 글자 Label 2/Bold status/negative */}
              <button
                type="button"
                onClick={() => setConfirm({ kind: "logout" })}
                className="interaction inline-flex h-control-md shrink-0 items-center justify-center gap-2xs overflow-clip rounded-lg bg-fill-normal px-sm typo-label-2-bold whitespace-nowrap text-status-negative backdrop-blur-[var(--blur-chrome)]"
              >
                로그아웃
              </button>
            </Row>
          </Section>
          <Divider />

          <Section title="화면">
            <Row label="테마" caption="앱 기본은 다크입니다">
              <SegmentedControl
                className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
                ariaLabel="테마"
                value={theme}
                onChange={setTheme}
              >
                <ResourceButton value="dark" label="다크" />
                <ResourceButton value="light" label="라이트" />
              </SegmentedControl>
            </Row>
          </Section>
          <Divider />

          <Section
            title="카테고리"
            action={
              <TextButton variant="assistive" leadingIcon="plus">
                카테고리 추가
              </TextButton>
            }
          >
            {CATEGORIES.map((category) => (
              <Row
                key={category.id}
                label={category.name}
                leading={
                  <ResourceCheckbox label={category.name} state="checked" color={`var(--${category.color})`} />
                }
              >
                {/* Color Picker: Figma에 아직 없음 */}
                <Placeholder>색 고르기</Placeholder>
                <div ref={menuFor === category.id ? menuRef : undefined} className="relative">
                  <IconButton
                    variant="secondary"
                    icon="dot-horizontal"
                    label={`${category.name} 더보기`}
                    aria-haspopup="listbox"
                    aria-expanded={menuFor === category.id}
                    onClick={() => setMenuFor((v) => (v === category.id ? null : category.id))}
                  />
                  {menuFor === category.id && (
                    <Menu
                      searchTab={false}
                      autoFocus
                      ariaLabel={`${category.name} 더보기`}
                      items={[
                        { value: "rename", label: "이름 바꾸기" },
                        { value: "delete", label: "삭제" },
                      ]}
                      onClose={() => setMenuFor(null)}
                      onSelect={(action) => {
                        setMenuFor(null);
                        if (action === "delete") setConfirm({ kind: "delete", categoryId: category.id });
                      }}
                      className="absolute top-full right-0 z-30 !w-[var(--size-menu-min-w)]"
                    />
                  )}
                </div>
              </Row>
            ))}
          </Section>
          <Divider />

          <Section title="시간표">
            <Row label="주 시작 요일">
              <SegmentedControl
                className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
                ariaLabel="주 시작 요일"
                value={weekStart}
                onChange={setWeekStart}
              >
                <ResourceButton value="mon" label="월요일" />
                <ResourceButton value="sun" label="일요일" />
              </SegmentedControl>
            </Row>
            <Row label="표시 시간대" caption="타임블록에 보이는 시간 범위">
              <div className="w-today">
                <Select size="small" ariaLabel="표시 시간대" options={TIME_RANGES} value={timeRange} onChange={setTimeRange} />
              </div>
            </Row>
          </Section>
          <Divider />

          <Section title="일정 규칙">
            <Row label="진행중 일정 다음 날 이월" caption="날짜가 지난 진행중 일정을 오늘로 옮기고 시간을 비웁니다">
              <Switch size="small" label="진행중 일정 다음 날 이월" active={carryOver} onActiveChange={setCarryOver} />
            </Row>
            <Row label="완료 일정 맨 아래로" caption="투두리스트에서 완료한 일정을 카테고리 맨 아래에 둡니다">
              <Switch size="small" label="완료 일정 맨 아래로" active={completedLast} onActiveChange={setCompletedLast} />
            </Row>
            <Row label="마감기한 임박 기준" caption="마감이 오늘부터 며칠 안이면 임박으로 셉니다 (지금 3일)">
              {/* Stepper: Figma에 아직 없음 */}
              <Placeholder>숫자 조절 (3일)</Placeholder>
            </Row>
          </Section>

        </div>
      </section>
      </div>

      {confirm?.kind === "delete" && deleting && (
        <Alert
          modal
          variant="double action"
          negative
          title={`'${deleting.name}' 카테고리를 삭제할까요?`}
          description="이 카테고리의 일정은 '기본' 그룹으로 옮겨집니다."
          subAction="취소"
          mainAction="삭제"
          onSubAction={() => setConfirm(null)}
          onMainAction={() => setConfirm(null)}
          onClose={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === "logout" && (
        <Alert
          modal
          variant="double action"
          negative
          title="로그아웃할까요?"
          description="다시 로그인하면 일정을 이어서 볼 수 있습니다."
          subAction="취소"
          mainAction="로그아웃"
          onSubAction={() => setConfirm(null)}
          onMainAction={() => setConfirm(null)}
          onClose={() => setConfirm(null)}
        />
      )}
    </main>
  );
}

/** 섹션: 제목 줄 + List Cell 행들 */
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2xs px-md">
      <div className="flex items-center justify-between px-xs pb-2xs">
        <h2 className="typo-body-2-bold text-label-strong">{title}</h2>
        {action}
      </div>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

/** 설정 한 줄: List Cell(제목·설명) + 오른쪽 컨트롤 */
function Row({
  label,
  caption,
  leading,
  children,
}: {
  label: string;
  caption?: string;
  leading?: ReactNode;
  children?: ReactNode;
}) {
  // ListCell 위아래 space/2xs + 바깥 space/2xs = 행 위아래 8
  return (
    <div className="py-2xs">
      <ListCell
        label={label}
        caption={caption}
        leadingContent={leading}
        verticalAlign="center"
        interactive={false}
        trailingContent={children && <div className="flex items-center gap-xs">{children}</div>}
      />
    </div>
  );
}

/** Figma에 아직 없는 컴포넌트 자리 (회색 상자) */
function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div
      aria-label={`${children} (준비 중)`}
      className="flex h-control-md items-center rounded-sm border border-dashed border-line-strong bg-fill-strong px-sm typo-caption-1-regular text-label-assistive"
    >
      {children}
    </div>
  );
}
