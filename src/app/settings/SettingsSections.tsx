"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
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
import { CATEGORIES } from "@/data/sample";
import type { SettingsSectionId } from "./sections";

/**
 * 설정 항목별 페이지 내용. 1차: 화면 구성만 — 값은 그 페이지 안에서만 바뀌고 저장하지 않는다.
 * Figma에 아직 없는 Stepper(마감 임박 일수)와 Color Picker(카테고리 색)는 회색 자리 표시(Placeholder)로 둔다.
 */
export function SettingsSection({ id }: { id: SettingsSectionId }) {
  switch (id) {
    case "account":
      return <AccountSettings />;
    case "display":
      return <DisplaySettings />;
    case "category":
      return <CategorySettings />;
    case "timetable":
      return <TimetableSettings />;
    case "rules":
      return <RuleSettings />;
  }
}

/** 계정: 프로필, 닉네임, 로그아웃 */
function AccountSettings() {
  const [name, setName] = useState("사용자");
  /** 닉네임을 고치는 중이면 입력 중인 글자, 아니면 null */
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const saveName = () => {
    if (nameDraft?.trim()) setName(nameDraft.trim());
    setNameDraft(null);
  };

  return (
    <Rows>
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
        {/* Solid Button Variant=Negative, Size=Small (Figma 7:14419). 코드 SolidButton에는 Assistive만 있어
            Figma 레이어를 여기서 그린다: 높이 32, 좌우 space/sm, 라운드 radius/lg,
            fill/normal + 배경 흐림(iOS/Materials/Chrome), 글자 Label 2/Bold status/negative */}
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="interaction inline-flex h-control-md shrink-0 items-center justify-center gap-2xs overflow-clip rounded-lg bg-fill-normal px-sm typo-label-2-bold whitespace-nowrap text-status-negative backdrop-blur-[var(--blur-chrome)]"
        >
          로그아웃
        </button>
      </Row>
      {confirmLogout && (
        <Alert
          modal
          variant="double action"
          negative
          title="로그아웃할까요?"
          description="다시 로그인하면 일정을 이어서 볼 수 있습니다."
          subAction="취소"
          mainAction="로그아웃"
          onSubAction={() => setConfirmLogout(false)}
          onMainAction={() => setConfirmLogout(false)}
          onClose={() => setConfirmLogout(false)}
        />
      )}
    </Rows>
  );
}

/** 화면: 앱을 열 때 GNB 첫 탭. 테마는 다크 MVP라 이번에는 넣지 않는다 (2026-12-03 결정) */
function DisplaySettings() {
  const [firstTab, setFirstTab] = useState<"inbox" | "control">("inbox");
  return (
    <Rows>
      <Row label="앱을 열 때 첫 탭" caption="GNB 패널에서 처음 보여 줄 탭">
        <SegmentedControl
          className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
          ariaLabel="앱을 열 때 첫 탭"
          value={firstTab}
          onChange={setFirstTab}
        >
          <ResourceButton value="inbox" label="인박스" />
          <ResourceButton value="control" label="컨트롤" />
        </SegmentedControl>
      </Row>
    </Rows>
  );
}

/** 카테고리: 목록과 색, 추가, 더보기(이름 바꾸기·삭제) */
function CategorySettings() {
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const deleting = CATEGORIES.find((c) => c.id === deletingId);

  // 더보기 메뉴: 바깥을 누르면 닫는다
  useEffect(() => {
    if (!menuFor) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuFor(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuFor]);

  return (
    <Rows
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
          leading={<ResourceCheckbox label={category.name} state="checked" color={`var(--${category.color})`} />}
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
                  if (action === "delete") setDeletingId(category.id);
                }}
                className="absolute top-full right-0 z-30 !w-[var(--size-menu-min-w)]"
              />
            )}
          </div>
        </Row>
      ))}
      {deleting && (
        <Alert
          modal
          variant="double action"
          negative
          title={`'${deleting.name}' 카테고리를 삭제할까요?`}
          description="이 카테고리의 일정은 '기본' 그룹으로 옮겨집니다."
          subAction="취소"
          mainAction="삭제"
          onSubAction={() => setDeletingId(null)}
          onMainAction={() => setDeletingId(null)}
          onClose={() => setDeletingId(null)}
        />
      )}
    </Rows>
  );
}

const TIME_RANGES = [
  { value: "06-02", label: "06:00 – 다음 날 02:00", caption: "기본" },
  { value: "07-24", label: "07:00 – 24:00" },
  { value: "00-24", label: "00:00 – 24:00" },
];

const BLOCK_LENGTHS = [
  { value: "30", label: "30분" },
  { value: "60", label: "1시간", caption: "기본" },
  { value: "90", label: "1시간 30분" },
  { value: "120", label: "2시간" },
];

/** 시간표: 주 시작 요일, 표시 시간대, 새 타임블록 기본 길이 */
function TimetableSettings() {
  const [weekStart, setWeekStart] = useState<"mon" | "sun">("mon");
  const [timeRange, setTimeRange] = useState("06-02");
  const [blockLength, setBlockLength] = useState("60");
  return (
    <Rows>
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
      <Row label="새 타임블록 기본 길이" caption="인박스·투두리스트 일정을 시간표에 놓을 때의 길이">
        <div className="w-today">
          <Select size="small" ariaLabel="새 타임블록 기본 길이" options={BLOCK_LENGTHS} value={blockLength} onChange={setBlockLength} />
        </div>
      </Row>
    </Rows>
  );
}

/** 일정: 진행중 이월, 완료 일정 맨 아래로, 마감기한 임박 기준, Option/Alt 드래그 복사 */
function RuleSettings() {
  const [carryOver, setCarryOver] = useState(true);
  const [completedLast, setCompletedLast] = useState(true);
  const [copyDrag, setCopyDrag] = useState(true);
  return (
    <Rows>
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
      <Row label="Option(Alt) 드래그로 복사" caption="끄면 Option(Alt)을 누른 채 끌어도 복사하지 않고 옮깁니다">
        <Switch size="small" label="Option(Alt) 드래그로 복사" active={copyDrag} onActiveChange={setCopyDrag} />
      </Row>
    </Rows>
  );
}

/** 한 항목의 행 묶음. action은 목록 위 오른쪽(예: 카테고리 추가) */
function Rows({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      {action && <div className="flex justify-end px-xs pb-2xs">{action}</div>}
      {children}
    </div>
  );
}

/** 설정 한 줄: List Cell(제목·설명) + 오른쪽 컨트롤. ListCell 위아래 space/2xs + 바깥 space/2xs = 행 위아래 8 */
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
