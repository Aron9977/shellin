"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { elementAnchor, Popover, type PopoverAnchor } from "@/components/ui/Popover";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/IconButton";
import { ListCell } from "@/components/ui/ListCell";
import { Menu } from "@/components/ui/Menu";
import { Segment } from "@/components/ui/Segment";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { SolidButton } from "@/components/ui/SolidButton";
import { Switch } from "@/components/ui/Switch";
import { TextButton } from "@/components/ui/TextButton";
import { TextField } from "@/components/ui/TextField";
import { ListSection } from "@/components/ui/ListSection";
import { Toast } from "@/components/ui/Toast";
import { CharacterNumber } from "@/components/ui/CharacterNumber";
import { Divider } from "@/components/ui/Divider";
import { TRASH_DAYS, useTaskStore, type TrashedTask } from "@/lib/task-store";
import { CATEGORY_COLORS } from "@/lib/tasks";
import { cn } from "@/lib/cn";
import {
  canSaveDisplayName,
  countGraphemes,
  DISPLAY_NAME_MAX,
  DISPLAY_NAME_MESSAGES,
  normalizeDisplayName,
  validateDisplayName,
  type DisplayNameError,
} from "@/lib/display-name";
import { useSettings } from "@/lib/settings-store";
import type { SettingsSectionId } from "./sections";

/**
 * 설정 항목별 페이지 내용. 1차: 화면 구성만 — 값은 그 페이지 안에서만 바뀌고 저장하지 않는다.
 * Color Picker(카테고리 색)는 2026-12-04 디자인 시스템 컬러로 만들었다 (components/ui/ColorPicker).
 */
export function SettingsSection({
  id,
  addCategory = false,
}: {
  id: SettingsSectionId;
  /** 카테고리: 들어오자마자 "카테고리 추가" 이름 입력란을 연다. 앱에서는 주소 /settings/category?add=1이 같은 일을 한다 (Storybook에서 그 상태를 보려고 둔다) */
  addCategory?: boolean;
}) {
  switch (id) {
    case "account":
      return <AccountSettings />;
    case "display":
      return <DisplaySettings />;
    case "category":
      return <CategorySettings autoAdd={addCategory} />;
    case "trash":
      return <TrashSettings />;
    case "rules":
      return <RuleSettings />;
  }
}

/**
 * 계정 (Figma Setting/Account 379:89661): 아바타(XXL + 연필 배지), 닉네임, 이메일 | Divider | 로그아웃·계정 삭제
 * 왼쪽에 너비 320 열. 바깥 여백은 Figma처럼 왼쪽·위 space/xl (패널 Content의 space/md에 space/xs를 더한다)
 */
function AccountSettings() {
  const [confirm, setConfirm] = useState<"logout" | "delete" | null>(null);
  const { user, ready, configured, email, avatarUrl, signIn, signOut } = useSettings();
  return (
    <div className="flex flex-col">
      {/* Content 1: 아바타·닉네임·이메일. 위·왼쪽·아래 space/xl (패널 Content의 space/md + space/xs) */}
      <div className="pt-xs pb-xl pl-xs">
        <div className="flex w-[var(--layout-setting-account-width)] flex-col items-start gap-2xl">
          <Avatar size="xxl" iconBadge src={avatarUrl ?? undefined} />
          <div className="flex w-full flex-col gap-md">
            <DisplayNameField />
            {/* 이메일: 읽기 전용. 로그인한 구글 계정 주소.
                List Section 상자는 최소 높이 40인데 List Cell은 32라, 닉네임 보기 줄처럼 위아래 space/2xs로 감싸 가운데에 둔다 */}
            <ListSection title="이메일">
              <div className="px-2xs py-2xs">
                <ListCell label={email ?? "-"} verticalAlign="center" interactive={false} />
              </div>
            </ListSection>
          </div>
        </div>
      </div>
      {/* Divider (Figma 390:100702): 패널 너비 그대로(양옆 여백 없이), 28% */}
      <div className="-mx-md">
        <Divider opacity={28} />
      </div>
      {/* Content 2 (Figma 390:100704): 로그아웃·계정 삭제. 위·왼쪽 space/xl. 비밀번호 변경은 구글 로그인만 써서 뺐다 (2026-12-03) */}
      <div className="flex flex-col items-start gap-2xl pt-xl pl-xs">
        {/* 로그아웃·계정 삭제 (Figma 385:93500): Solid Button Assistive/Small 두 개, 간격 space/xs.
            로그아웃 글자는 Label 2/Bold, 계정 삭제 글자는 status/negative (Figma 인스턴스에서 덮어쓴 값) */}
        {/* 로그인하지 않았으면 두 버튼 자리에 구글 로그인 버튼 하나. Supabase 키가 아직 없으면(배포 환경 변수 전) 예전처럼 두 버튼만 */}
        {configured && ready && !user ? (
          <SolidButton onClick={() => void signIn()}>
            <span className="typo-label-2-bold">구글 계정으로 로그인</span>
          </SolidButton>
        ) : (
          <div className="flex items-start gap-xs">
            <SolidButton onClick={() => setConfirm("logout")}>
              <span className="typo-label-2-bold">로그아웃</span>
            </SolidButton>
            <SolidButton onClick={() => setConfirm("delete")}>
              <span className="text-status-negative">계정 삭제</span>
            </SolidButton>
          </div>
        )}
      </div>
      {confirm === "logout" && (
        <Alert
          modal
          variant="double-action"
          negative
          title="로그아웃할까요?"
          description="다시 로그인하면 일정을 이어서 볼 수 있습니다."
          subAction="취소"
          mainAction="로그아웃"
          onSubAction={() => setConfirm(null)}
          onMainAction={() => {
            setConfirm(null);
            void signOut();
          }}
          onClose={() => setConfirm(null)}
        />
      )}
      {/* 계정 삭제 확인: 되돌릴 수 없는 동작이라 확인 창을 거친다. 실제 삭제는 4단계(Supabase)에서 연결 */}
      {confirm === "delete" && (
        <Alert
          modal
          variant="double-action"
          negative
          title="계정을 삭제할까요?"
          description="일정과 카테고리가 모두 지워지고 되돌릴 수 없습니다."
          subAction="취소"
          mainAction="계정 삭제"
          onSubAction={() => setConfirm(null)}
          onMainAction={() => setConfirm(null)}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

/**
 * 닉네임 (Figma Setting/Name 382:93150 + 닉네임 정책, PRD 5장)
 *   보기: List Section 안 List Cell(이름) + 오른쪽 Text Button "변경"(74%, Figma 문구)
 *   고치기: List Section 안 TextField(40px) + 오른쪽 Text Button "저장", 아래 줄(간격 space/2xs) 왼쪽 안내/오류·오른쪽 글자 수
 *   전환: 입력란·이름 줄은 살짝 떠오르며 나타나고, 아래 줄은 높이 0에서 펼쳐진다
 *   취소: Cancel 버튼 없이 입력란 바깥을 누르거나 Esc (저장하지 않고 마지막 저장값으로, 오류도 지운다)
 *   검사: lib/display-name (화면과 분리). 포커스가 빠질 때 검사하고, 20자 초과는 입력 즉시(한글 조합이 끝난 뒤) 보인다.
 *   오류가 풀리면 바로 기본 상태로. 저장 버튼은 유효하고 저장된 값과 다르고 저장 중이 아닐 때만 켜진다.
 *   저장 성공·실패는 Toast로 알린다. 저장 위치는 Supabase user_metadata.display_name (lib/settings-store)
 */
function DisplayNameField() {
  const { displayName: saved, saveDisplayName } = useSettings();
  /** 고치는 중이면 입력 중인 글자, 아니면 null */
  const [draft, setDraft] = useState<string | null>(null);
  const [shownError, setShownError] = useState<DisplayNameError | null>(null);
  const [composing, setComposing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  };

  // 입력이 바뀔 때: 이미 오류가 보이면 다시 검사해 풀리면 바로 지우고, 20자 초과는 바로 보인다 (조합 중에는 하지 않는다)
  const recheck = (value: string) => {
    const error = validateDisplayName(value);
    if (shownError !== null || error === "tooLong") setShownError(error);
  };

  const editing = draft !== null;
  const count = editing ? countGraphemes(normalizeDisplayName(draft)) : 0;
  const saveEnabled = editing && !saving && canSaveDisplayName(draft, saved);

  const cancel = () => {
    setDraft(null);
    setShownError(null);
  };
  // 고치는 중에 입력란(닉네임 묶음) 바깥을 누르면 취소한다. 저장 중에는 그대로 둔다
  const fieldRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!editing || saving) return;
    const onDown = (e: PointerEvent) => {
      if (!fieldRef.current?.contains(e.target as Node)) cancel();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [editing, saving]);

  const save = async () => {
    if (!editing || !saveEnabled) return;
    const next = normalizeDisplayName(draft);
    setSaving(true);
    try {
      // Supabase user_metadata.display_name에 저장 (로그인하지 않았으면 이 화면에만)
      await saveDisplayName(next);
      setDraft(null);
      setShownError(null);
      showToast(DISPLAY_NAME_MESSAGES.saved);
    } catch {
      // 실패하면 저장된 값은 그대로, 입력한 값도 그대로 둔다
      showToast(DISPLAY_NAME_MESSAGES.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const message = shownError ? DISPLAY_NAME_MESSAGES[shownError] : DISPLAY_NAME_MESSAGES.supporting;

  return (
    <div ref={fieldRef} className="flex w-full flex-col gap-2xs">
      <ListSection title="닉네임">
        {editing ? (
          <TextField
            // 변경을 누르면 입력란이 살짝 떠오르며 나타난다 (설정 항목 전환과 같은 시간·곡선)
            className="animate-panel-enter"
            size="40px"
            ariaLabel="닉네임"
            placeholder="닉네임을 입력해 주세요"
            autoFocus
            value={draft}
            error={shownError !== null}
            onChange={(e) => {
              setDraft(e.target.value);
              if (!composing) recheck(e.target.value);
            }}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(e) => {
              setComposing(false);
              recheck(e.currentTarget.value);
            }}
            onBlur={(e) => {
              // 저장 버튼을 누르느라 포커스가 빠질 때는 검사 문구를 띄우지 않는다 (Tab으로 빠질 때만 검사)
              if (e.relatedTarget instanceof HTMLElement && e.currentTarget.closest("label")?.contains(e.relatedTarget)) return;
              setShownError(validateDisplayName(e.currentTarget.value));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) void save();
              if (e.key === "Escape") cancel();
            }}
            trailingContent={
              <TextButton
                variant="assistive"
                onClick={() => void save()}
                disable={!saveEnabled}
                aria-busy={saving || undefined}
              >
                {saving ? "저장 중…" : "저장"}
              </TextButton>
            }
          />
        ) : (
          <div className="animate-panel-enter px-2xs py-2xs">
            <ListCell
              label={saved}
              verticalAlign="center"
              interactive={false}
              trailingContent={
                <span className="pl-xs">
                  <TextButton variant="assistive" opacity={74} onClick={() => setDraft(saved)}>
                    변경
                  </TextButton>
                </span>
              }
            />
          </div>
        )}
      </ListSection>
      {/* 아래 줄: 왼쪽 안내 또는 오류, 오른쪽 글자 수 (Figma Plain Text: Caption 1/Regular, 88%).
          고치는 동안 늘 같은 높이로 있어 오류가 생겨도 아래 내용이 움직이지 않는다 */}
      {editing && (
        // 아래 줄은 높이 0에서 펼쳐지며 나타나, 아래 내용(이메일 등)이 툭 밀리지 않고 부드럽게 내려간다
        <div className="grid animate-inbox-filter">
          <div className="flex min-h-0 w-full items-start gap-xs overflow-hidden px-2xs opacity-[var(--opacity-88)]">
            <p
              role={shownError ? "alert" : undefined}
              className={cn(
                "min-w-0 flex-1 typo-caption-1-regular",
                shownError ? "text-status-negative" : "text-label-alternative",
              )}
            >
              {message}
            </p>
            {/* 글자 수: TextField의 리소스 Character Number. 닉네임은 앞뒤 공백을 지운 글자 수를 세므로(PRD 5장) 여기서 세어 넘긴다 */}
            <CharacterNumber count={count} limit={DISPLAY_NAME_MAX} />
          </div>
        </div>
      )}
      {/* 저장 결과 Toast: 화면 아래 가운데. 내용이 떠오르는 애니메이션(transform) 안이면 fixed가 그 안에 갇혀서 body에 그린다 */}
      {toast &&
        createPortal(
          <div className="fixed bottom-xl left-1/2 z-50 -translate-x-1/2">
            <Toast>{toast}</Toast>
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * 화면 (Figma Setting/Display 377:80955): 너비 440 줄 6개, 줄 사이 space/2xs
 *   한 줄 = List Cell(Vertical Padding 12px, 제목만) + 오른쪽 Segmented Control(Solid, Small, 너비 2칸 121·3칸 169)
 *   기본 일정 길이·타임블록 표시 시간 범위는 오른쪽 Select(Small, 너비 208)
 *   바깥 여백은 계정과 같이 위·왼쪽 space/xl. 고른 값은 Figma 시안 그대로이고 아직 저장·동작과 연결하지 않았다
 */
function DisplaySettings() {
  const { settings, updateSettings } = useSettings();
  const { firstTab, clock, weekStart, view, timeRange } = settings;
  const length = String(settings.blockMinutes);
  const setFirstTab = (v: typeof firstTab) => updateSettings({ firstTab: v });
  const setClock = (v: typeof clock) => updateSettings({ clock: v });
  const setWeekStart = (v: typeof weekStart) => updateSettings({ weekStart: v });
  const setView = (v: typeof view) => updateSettings({ view: v });
  const setLength = (v: string) => updateSettings({ blockMinutes: Number(v) });
  const setTimeRange = (v: string) => updateSettings({ timeRange: v });
  return (
    // 줄 너비 440, 제목은 줄 왼쪽 끝(패널에서 space/xl)에서 시작한다 (Figma List Cell Fill Width=False: 안쪽 좌우 여백 없음).
    // ListCell이 좌우 space/xs를 갖고 있어 그만큼 열을 넓히고 왼쪽 여백(pl)은 두지 않는다
    <div className="flex w-[calc(var(--layout-setting-display-width)+var(--space-xs)*2)] flex-col gap-2xs pt-xs">
      <SegmentRow
        label="처음 표시할 탭"
        value={firstTab}
        onChange={setFirstTab}
        options={[
          ["inbox", "인박스"],
          ["control", "컨트롤"],
        ]}
      />
      <SegmentRow
        label="시간 표기 방식"
        value={clock}
        onChange={setClock}
        options={[
          ["12", "12시간"],
          ["24", "24시간"],
        ]}
      />
      <SegmentRow
        label="한 주의 시작 요일"
        value={weekStart}
        onChange={setWeekStart}
        options={[
          ["sun", "일요일"],
          ["mon", "월요일"],
        ]}
      />
      <SegmentRow
        label="기본 캘린더 뷰"
        value={view}
        onChange={setView}
        options={[
          ["3day", "3일"],
          ["5day", "5일"],
          ["week", "주"],
          ["month", "월"],
        ]}
      />
      <SelectRow label="기본 일정 길이" value={length} onChange={setLength} options={BLOCK_LENGTHS} />
      <SelectRow label="타임블록 표시 시간 범위" value={timeRange} onChange={setTimeRange} options={TIME_RANGES} />
    </div>
  );
}

/** Setting/GNB 한 줄: List Cell(위아래 12 = ListCell space/2xs + 바깥 space/xs) + 오른쪽 Segmented Control */
function SegmentRow<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: [T, string][];
}) {
  return (
    <div className="py-xs">
      <ListCell
        label={label}
        verticalAlign="center"
        interactive={false}
        trailingContent={
          <SegmentedControl
            className={options.length >= 3 ? "w-[var(--size-setting-segmented-3)]" : "w-[var(--size-setting-segmented-2)]"}
            ariaLabel={label}
            value={value}
            onChange={onChange}
          >
            {options.map(([v, l], i) => (
              // Segment가 셋 이상이면 사이에 Divider (2026-12-10 요청: 기본 캘린더 뷰). 고른 Segment의 양옆 선은 뺀다
              <Segment key={v} value={v} label={l} divider={options.length >= 3 && i < options.length - 1 && options[i + 1][0] !== value} />
            ))}
          </SegmentedControl>
        }
      />
    </div>
  );
}

const BLOCK_LENGTHS = [
  { value: "15", label: "15분" },
  { value: "30", label: "30분" },
  { value: "60", label: "1시간", caption: "기본" },
  { value: "90", label: "1시간 30분" },
  { value: "120", label: "2시간" },
];

/** 설정 한 줄: List Cell(위아래 12) + 오른쪽 Select(Small, 너비 208). 펼친 목록은 Menu */
function SelectRow({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; caption?: string }[];
}) {
  return (
    <div className="py-xs">
      <ListCell
        label={label}
        verticalAlign="center"
        interactive={false}
        trailingContent={
          <div className="w-[var(--size-setting-select)]">
            <Select size="small" ariaLabel={label} options={options} value={value} onChange={onChange} />
          </div>
        }
      />
    </div>
  );
}

/**
 * 카테고리 (2026-12-04 동작 연결): 목록과 색, 추가, 더보기(이름 바꾸기·삭제). categories에 저장한다 (lib/task-store)
 * 구성 (2026-12-10 요청): 최대 너비 400(--layout-setting-column-width) 안에 List Section 하나. 안은 List Cell(Fill Width, 위아래 8px)을
 *   Divider로 나눠 늘어놓고, 맨 아래 줄이 "카테고리 추가" List Cell이다 (이전에는 목록 위 Text Button, 줄 앞에 체크박스)
 *   한 줄: Leading Content = 카테고리 색(Color Swatch Large, 누르면 Color Picker) · 제목 = 카테고리 이름 · Trailing Content = 더보기(Icon Button …)
 *   색: 색 견본을 누르면 Popover 안 Color Picker. 고르면 바로 바뀐다 (투두리스트·타임블록 색도 함께)
 *   더보기: Popover 안 Menu(Width=Min, Flush). List Section이 안쪽을 잘라 줄 안에 띄우지 않는다
 *   카테고리 추가: "새 카테고리"를 만들고 바로 이름 고치기 상태로
 *   자동으로 열기 (2026-12-14): 주소가 /settings/category?add=1이면(홈 투두리스트 "새 카테고리 추가") 들어오자마자
 *     "카테고리 추가"를 누른 것과 같은 상태가 된다. 연 뒤에는 주소에서 ?add=1을 지워 새로고침 때 다시 열리지 않는다
 *   이름 바꾸기: 이름 자리가 TextField(32px)로. Enter·바깥 클릭 저장, Esc 취소. 비었거나 같은 이름이 있으면 Toast로 알리고 되돌린다
 *   삭제: 확인 창(Alert Negative) → 일정이 있으면 한 번 더 묻는다(Alert Vertical): '기본'으로 옮기기 / 일정도 모두 삭제
 */
function CategorySettings({ autoAdd = false }: { autoAdd?: boolean }) {
  const { tasks, categories: CATEGORIES, mode, addCategory, updateCategory, deleteCategory, notify } = useTaskStore();
  const router = useRouter();
  // 더보기 메뉴: 어느 카테고리의 메뉴를 어디(… 버튼 아래)에 띄울지. List Section이 안쪽을 잘라 메뉴는 Popover로 띄운다
  const [menuFor, setMenuFor] = useState<{ id: string; anchor: PopoverAnchor } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [colorFor, setColorFor] = useState<{ id: string; anchor: PopoverAnchor } | null>(null);
  const deleting = CATEGORIES.find((c) => c.id === deletingId);
  // 삭제 확인 단계: confirm(지울지) → tasks(일정이 있으면 옮길지·함께 지울지)
  const [deleteStep, setDeleteStep] = useState<"confirm" | "tasks">("confirm");
  const deletingCount = deleting ? tasks.filter((t) => t.categoryId === deleting.id).length : 0;
  const closeDelete = () => {
    setDeletingId(null);
    setDeleteStep("confirm");
  };

  const add = () => {
    const names = new Set(CATEGORIES.map((c) => c.name));
    let name = "새 카테고리";
    for (let n = 2; names.has(name); n++) name = `새 카테고리 ${n}`;
    // 아직 안 쓴 색부터
    const used = new Set(CATEGORIES.map((c) => c.color));
    const color = CATEGORY_COLORS.find((c) => !used.has(c)) ?? CATEGORY_COLORS[CATEGORIES.length % CATEGORY_COLORS.length];
    const category = addCategory(name, color);
    setRenamingId(category.id);
  };
  // 자동으로 열기: 주소 ?add=1(앱) 또는 autoAdd(Storybook). useSearchParams는 Suspense 경계가 없으면 빌드 오류가 나서 주소를 직접 읽는다.
  // 카테고리를 다 읽은 뒤(mode가 loading이 아닐 때)에 연다 — 읽는 중에 만들면 읽어 온 목록이 덮어쓴다.
  // autoAdd가 꺼졌다 다시 켜지면 한 번 더 연다. 개발 모드의 effect 두 번 실행에는 한 번만 (opened)
  const opened = useRef(false);
  useEffect(() => {
    if (mode === "loading") return;
    const fromUrl = new URLSearchParams(window.location.search).get("add") === "1";
    if (!autoAdd && !fromUrl) {
      opened.current = false;
      return;
    }
    if (opened.current) return;
    opened.current = true;
    add();
    if (fromUrl) router.replace("/settings/category");
    // add는 렌더마다 새로 만들어져서 의존성에 넣지 않는다 (열 때 한 번만 부른다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, autoAdd]);
  const rename = (id: string, value: string) => {
    setRenamingId(null);
    const name = value.trim();
    const current = CATEGORIES.find((c) => c.id === id);
    if (!current || name === current.name) return;
    if (!name) return notify("카테고리 이름을 입력해 주세요.");
    if (CATEGORIES.some((c) => c.id !== id && c.name === name)) return notify("같은 이름의 카테고리가 있어요.");
    updateCategory(id, { name });
  };

  return (
    <div className="flex w-full max-w-[var(--layout-setting-column-width)] flex-col pt-xs">
      <ListSection>
        {CATEGORIES.map((category, index) => (
          <Fragment key={category.id}>
            {index > 0 && <Divider />}
            <ListCell
              fillWidth
              verticalPadding="8px"
              verticalAlign="center"
              interactive={false}
              label={
                renamingId === category.id ? (
                  <RenameField name={category.name} onDone={(value) => rename(category.id, value)} onCancel={() => setRenamingId(null)} />
                ) : (
                  category.name
                )
              }
              leadingContent={
                // 카테고리 색: 누르면 Color Picker
                <button
                  type="button"
                  aria-label={`${category.name} 색 바꾸기`}
                  aria-haspopup="dialog"
                  aria-expanded={colorFor?.id === category.id}
                  onClick={(e) => {
                    const anchor = elementAnchor(e.currentTarget);
                    setColorFor((v) => (v?.id === category.id ? null : { id: category.id, anchor }));
                  }}
                  className="interaction flex cursor-pointer items-center justify-center rounded-md [--interaction-inset:calc(-1*var(--space-2xs))]"
                >
                  <ColorSwatch color={`var(--${category.color})`} />
                </button>
              }
              trailingContent={
                // 이름 고치기 칸과 붙지 않게 왼쪽 space/xs
                <span className="flex pl-xs">
                  <IconButton
                    variant="secondary"
                    icon="dot-horizontal"
                    ariaLabel={`${category.name} 더보기`}
                    aria-haspopup="listbox"
                    aria-expanded={menuFor?.id === category.id}
                    onClick={(e) => {
                      const anchor = elementAnchor(e.currentTarget);
                      setMenuFor((v) => (v?.id === category.id ? null : { id: category.id, anchor }));
                    }}
                  />
                </span>
              }
            />
          </Fragment>
        ))}
        {CATEGORIES.length > 0 && <Divider />}
        {/* 카테고리 추가: 목록의 마지막 줄. 줄 전체를 누른다 */}
        <ListCell
          fillWidth
          verticalPadding="8px"
          verticalAlign="center"
          label="카테고리 추가"
          leadingContent={
            <span className="flex size-icon-lg items-center justify-center text-label-alternative">
              <Icon name="plus" size={20} />
            </span>
          }
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          onClick={add}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              add();
            }
          }}
        />
      </ListSection>
      {menuFor && (
        <Popover anchor={menuFor.anchor} placement="below" surface={false} role="presentation" onClose={() => setMenuFor(null)}>
          <Menu
            searchTab={false}
            autoFocus
            ariaLabel="카테고리 더보기"
            items={[
              { value: "rename", label: "이름 바꾸기" },
              { value: "delete", label: "삭제", negative: true },
            ]}
            onClose={() => setMenuFor(null)}
            onSelect={(action) => {
              const id = menuFor.id;
              setMenuFor(null);
              if (action === "delete") setDeletingId(id);
              if (action === "rename") setRenamingId(id);
            }}
            width="min"
            flush
          />
        </Popover>
      )}
      {colorFor && (
        <Popover anchor={colorFor.anchor} placement="below" onClose={() => setColorFor(null)} ariaLabel="카테고리 색">
          <ColorPicker
            className="p-sm"
            ariaLabel="카테고리 색"
            value={CATEGORIES.find((c) => c.id === colorFor.id)?.color}
            onChange={(color) => {
              updateCategory(colorFor.id, { color });
              setColorFor(null);
            }}
          />
        </Popover>
      )}
      {/* 삭제 1단계: 정말 지울지 */}
      {deleting && deleteStep === "confirm" && (
        <Alert
          modal
          variant="double-action"
          negative
          title={`'${deleting.name}' 카테고리를 삭제할까요?`}
          description={deletingCount > 0 ? `이 카테고리에 일정 ${deletingCount}개가 있어요.` : undefined}
          subAction="취소"
          mainAction="삭제"
          onSubAction={closeDelete}
          onMainAction={() => {
            // 일정이 없으면 바로 지우고, 있으면 일정을 어떻게 할지 묻는다
            if (deletingCount === 0) {
              deleteCategory(deleting.id);
              closeDelete();
            } else setDeleteStep("tasks");
          }}
          onClose={closeDelete}
        />
      )}
      {/* 삭제 2단계 (일정이 있을 때): '기본'으로 옮길지, 함께 지울지 (2026-12-04). Esc·바깥 클릭은 삭제 취소 */}
      {deleting && deleteStep === "tasks" && (
        <Alert
          modal
          variant="double-action"
          vertical
          negative
          title={`일정 ${deletingCount}개를 어떻게 할까요?`}
          description={`'${deleting.name}' 카테고리의 일정을 '기본'으로 옮기거나 함께 삭제할 수 있어요. 삭제한 일정은 되돌릴 수 없어요.`}
          subAction="'기본'으로 옮기기"
          mainAction="일정도 모두 삭제"
          onSubAction={() => {
            deleteCategory(deleting.id);
            closeDelete();
          }}
          onMainAction={() => {
            deleteCategory(deleting.id, { withTasks: true });
            closeDelete();
          }}
          onClose={closeDelete}
        />
      )}
    </div>
  );
}

/** 카테고리 이름 고치기: TextField(32px). Enter·바깥 클릭 저장(onDone), Esc 취소 */
function RenameField({ name, onDone, onCancel }: { name: string; onDone: (value: string) => void; onCancel: () => void }) {
  const [value, setValue] = useState(name);
  const finished = useRef(false);
  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    if (save) onDone(value);
    else onCancel();
  };
  return (
    <TextField
      ariaLabel="카테고리 이름"
      autoFocus
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) finish(true);
        if (e.key === "Escape") finish(false);
      }}
    />
  );
}

/** 휴지통 줄의 보조 문구: "오늘 삭제 · 인박스", "3일 전 삭제 · 10월 22일". 날짜가 없는 일정은 인박스 */
function trashCaption({ task, deletedAt }: TrashedTask): string {
  // 지운 날부터 오늘까지 지난 날 수 (이 기기의 달력 날짜 기준. 시각은 버린다)
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.max(0, Math.round((day(new Date()) - day(new Date(deletedAt))) / (24 * 60 * 60 * 1000)));
  const when = days === 0 ? "오늘 삭제" : `${days}일 전 삭제`;
  if (!task.date) return `${when} · 인박스`;
  const [, month, date] = task.date.split("-").map(Number);
  return `${when} · ${month}월 ${date}일`;
}

/**
 * 휴지통 (2026-12-14): 지운 일정(단건 삭제·인박스 선택 삭제)이 TRASH_DAYS일 동안 머무는 곳. 데이터는 lib/task-store의 trash
 *   저장은 기기별이다(localStorage, 계정별 키). 다른 기기에서 지운 일정은 여기 보이지 않는다 — 화면 안내 문구에는 넣지 않는다
 * 구성: 카테고리 설정과 같은 열(최대 너비 --layout-setting-column-width)
 *   위: 안내 문구 + 오른쪽 Text Button "휴지통 비우기"(비었으면 Disable)
 *   목록: List Section 안 List Cell(Fill Width, 위아래 8px, 가운데 정렬)을 Divider로 나눈다. 최근에 지운 것이 맨 위
 *     한 줄: 제목 = 일정 제목(한 줄 말줄임) · 보조 문구 = 지운 때 · 있던 곳 · Trailing Content = Text Button "복원" + "삭제"(Negative)
 *   복원: 바로 되돌리고 Toast. 삭제(완전 삭제)·휴지통 비우기: 되돌릴 수 없어 확인 창(Alert Negative)을 거친다
 */
function TrashSettings() {
  const { trash, restoreTask, purgeTask, emptyTrash, notify } = useTaskStore();
  // 확인 창: 완전히 지울 일정의 id, 또는 "all"(휴지통 비우기)
  const [confirm, setConfirm] = useState<{ purge: string } | "all" | null>(null);
  const close = () => setConfirm(null);
  return (
    <div className="flex w-full max-w-[var(--layout-setting-column-width)] flex-col gap-xs pt-xs">
      <div className="flex items-center justify-between gap-xs px-2xs">
        <p className="min-w-0 typo-label-2-medium text-label-alternative">지운 일정은 {TRASH_DAYS}일 동안 보관돼요.</p>
        <TextButton variant="assistive" disable={trash.length === 0} onClick={() => setConfirm("all")}>
          휴지통 비우기
        </TextButton>
      </div>
      {trash.length === 0 ? (
        <>
          {/* 빈 상태: EmptyView로 바꿀 자리 */}
          <div className="flex items-center justify-center py-2xl">
            <p className="typo-label-1-bold text-label-alternative">휴지통이 비어 있어요</p>
          </div>
        </>
      ) : (
        <ListSection>
          {trash.map((item, index) => (
            <Fragment key={item.task.id}>
              {index > 0 && <Divider />}
              <ListCell
                fillWidth
                verticalPadding="8px"
                verticalAlign="center"
                interactive={false}
                textEllipsis
                label={item.task.title}
                caption={trashCaption(item)}
                trailingContent={
                  // 제목과 붙지 않게 왼쪽 space/xs, 두 버튼 사이 space/sm
                  <span className="flex items-center gap-sm pl-xs">
                    <TextButton
                      variant="assistive"
                      aria-label={`${item.task.title} 복원`}
                      onClick={() => {
                        restoreTask(item.task.id);
                        notify("일정을 복원했어요.");
                      }}
                    >
                      복원
                    </TextButton>
                    <TextButton
                      variant="assistive"
                      negative
                      aria-label={`${item.task.title} 완전히 삭제`}
                      onClick={() => setConfirm({ purge: item.task.id })}
                    >
                      삭제
                    </TextButton>
                  </span>
                }
              />
            </Fragment>
          ))}
        </ListSection>
      )}
      {/* 완전 삭제 확인 */}
      {confirm !== null && confirm !== "all" && (
        <Alert
          modal
          variant="double-action"
          negative
          title="일정을 완전히 삭제할까요?"
          description="삭제하면 되돌릴 수 없어요."
          subAction="취소"
          mainAction="삭제"
          onSubAction={close}
          onMainAction={() => {
            purgeTask(confirm.purge);
            close();
          }}
          onClose={close}
        />
      )}
      {/* 휴지통 비우기 확인 */}
      {confirm === "all" && (
        <Alert
          modal
          variant="double-action"
          negative
          title="휴지통을 비울까요?"
          description={`일정 ${trash.length}개가 완전히 삭제돼요.`}
          subAction="취소"
          mainAction="비우기"
          onSubAction={close}
          onMainAction={() => {
            emptyTrash();
            close();
          }}
          onClose={close}
        />
      )}
    </div>
  );
}

const TIME_RANGES = [
  { value: "06-02", label: "06:00 – 다음 날 02:00", caption: "기본" },
  { value: "07-24", label: "07:00 – 24:00" },
  { value: "00-24", label: "00:00 – 24:00" },
];

/**
 * 일정 (Figma Setting/Rules 377:81950): 너비 400 줄 4개, 줄 사이 space/2xs, 위·왼쪽 space/xl. 설명 줄 없음
 *   스위치 줄: List Cell Interaction=True → 줄 전체에 Interaction/Light(× 0.75), 좌우로 바깥까지(Figma 약 15).
 *     줄 어디를 눌러도 스위치를 켜고 끈다
 *   마감 임박 기준: Select(Small, 너비 160). List Cell Interaction=False
 */
function RuleSettings() {
  const { settings, updateSettings } = useSettings();
  const { carryOver, completedLast, copyDrag } = settings;
  const dueSoon = String(settings.dueSoonDays);
  const setCarryOver = (v: boolean) => updateSettings({ carryOver: v });
  const setCompletedLast = (v: boolean) => updateSettings({ completedLast: v });
  const setDueSoon = (v: string) => updateSettings({ dueSoonDays: Number(v) });
  const setCopyDrag = (v: boolean) => updateSettings({ copyDrag: v });
  const setKeepInbox = (v: boolean) => updateSettings({ keepInboxOnDrop: v });
  return (
    <div className="flex w-[calc(var(--layout-setting-column-width)+var(--space-xs)*2)] flex-col gap-2xs pt-xs">
      <ToggleRow label="진행중 일정 다음 날 이월" active={carryOver} onChange={setCarryOver} />
      <ToggleRow label="완료 일정 맨 아래로" active={completedLast} onChange={setCompletedLast} />
      {/* Select(32)가 들어가도 줄 높이는 다른 줄과 같은 48 (Figma): 바깥 위아래 space/2xs */}
      <div className="py-2xs">
        <ListCell
          label="마감 임박 기준"
          verticalAlign="center"
          interactive={false}
          trailingContent={
            <div className="w-[var(--size-setting-select-sm)]">
              <Select size="small" ariaLabel="마감 임박 기준" options={DUE_SOON_DAYS} value={dueSoon} onChange={setDueSoon} />
            </div>
          }
        />
      </div>
      <ToggleRow label="Option(Alt) 드래그로 복사" active={copyDrag} onChange={setCopyDrag} />
      {/* 인박스 일정을 투두리스트·타임블록에 놓아도 인박스에 남길지 (2026-12-04 추가. 기본 꺼짐 = 옮기면 인박스에서 빠짐) */}
      <ToggleRow label="옮긴 인박스 일정 인박스에 남기기" active={settings.keepInboxOnDrop} onChange={setKeepInbox} />
    </div>
  );
}

/** 마감 임박 기준: 마감이 오늘부터 며칠 안이면 임박으로 셀지 (지금 규칙 3일, PRD 5장) */
const DUE_SOON_DAYS = [1, 2, 3, 5, 7].map((d) => ({
  value: String(d),
  label: `${d}일`,
  caption: d === 3 ? "기본" : undefined,
}));

/**
 * 스위치 한 줄 (List Cell Interaction=True): 줄을 누르면 켜고 끈다.
 * 인터랙션 레이어는 줄 위아래 전체(바깥 space/xs까지)와 좌우 space/6 바깥까지 (ListCell 안쪽 space/xs와 합쳐 Figma 약 15)
 */
function ToggleRow({ label, active, onChange }: { label: string; active: boolean; onChange: (active: boolean) => void }) {
  return (
    <div className="py-xs [--interaction-inset:calc(-1*var(--space-xs))_calc(-1*var(--space-6))]">
      <ListCell
        label={label}
        verticalAlign="center"
        className="cursor-pointer"
        onClick={() => onChange(!active)}
        trailingContent={
          <Switch
            size="small"
            ariaLabel={label}
            active={active}
            onActiveChange={onChange}
            // 줄 클릭과 겹쳐 두 번 바뀌지 않게
            onClick={(e) => e.stopPropagation()}
          />
        }
      />
    </div>
  );
}


