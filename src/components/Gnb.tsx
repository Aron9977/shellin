"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import type { Task } from "@/data/sample";
import { useDndMonitor, useDraggable, useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/cn";
import { taskCaption } from "@/lib/task-caption";
import { dragId, INBOX_DROP_ID, usePointerPosition, type DragData, type DropData } from "@/lib/drag";
import { recordTops, useFlip, useOpenOnce } from "@/lib/flip";
import { cssDuration } from "@/lib/motion";
import { fadeAmount, GNB_GLOW_OPACITY, glowLevel } from "@/lib/scrollGlow";
import { findKeyword, type MatchRange } from "@/lib/search";
import { useSettings } from "@/lib/settings-store";
import { useInlineTitleEdit, useTaskActive, useTaskActions, useTaskPointer } from "@/lib/task-actions";
import { useTaskStore } from "@/lib/task-store";
import { dateParts, formatTime } from "@/lib/schedule";
import type { Category } from "@/data/sample";
import {
  dDayLabel,
  parseTaskInput,
  sortSummaryTasks,
  summaryTasks,
  taskSummary,
  type SummaryKind,
  type CategoryFilter,
  type StatusFilter,
  type TaskDraft,
} from "@/lib/tasks";
import type { TaskStatus } from "@/types/task";
import { CalendarSmall } from "./CalendarSmall";
import { Toggle } from "./ui/Toggle";
import { InboxRow } from "./InboxRow";
import { TodayRow } from "./TodayRow";
import { TaskInput } from "./TaskInput";
import { TaskItem } from "./TaskItem";
import { Avatar } from "./ui/Avatar";
import { Checkbox } from "./ui/Checkbox";
import { CheckboxItem } from "./ui/CheckboxItem";
import { EmptyView } from "./ui/EmptyView";
import { ResourceActionArea } from "./ui/ResourceActionArea";
import { TabMenu } from "./ui/TabMenu";
import { Divider } from "./ui/Divider";
import { FavoriteToggle } from "./ui/FavoriteToggle";
import { Icon } from "./ui/Icon";
import { IconButton } from "./ui/IconButton";
import { ListCell } from "./ui/ListCell";
// Number: 개수 표시 컴포넌트다 (JavaScript 내장 Number가 아니다). 이 파일에서 숫자 변환은 parseInt·globalThis.Number를 쓴다
import { Number } from "./ui/Number";
import { ScrollBar } from "./ui/ScrollBar";
import { Segment } from "./ui/Segment";
import { SegmentedControl } from "./ui/SegmentedControl";
import { TextButton } from "./ui/TextButton";
import { TextField } from "./ui/TextField";

/**
 * GNB (Figma: GNB — Variant=Inbox 126:82379, Variant=Control 29:72343)
 * 왼쪽 아이콘 메뉴(48) + 세로 Divider + 인박스·컨트롤 패널
 *   배경 background/elevated, 라운드 radius/2xl
 *   너비: Inbox 368(w-gnb), Control 281(w-gnb-control). 탭을 바꾸면 --duration-gnb-width 동안 너비가 바뀐다
 *     인박스 너비는 홈에서 오른쪽 끝(Resize Handle)을 끌어 넓힐 수 있다: --layout-gnb-width를 덮어쓴다 (설정 inboxWidth, 2026-12-04).
 *     컨트롤 탭은 늘 281 고정, 인박스로 돌아오면 넓힌 너비로
 * 컨트롤 탭 (Figma Control): Calendar_Small · Divider · Menu(현황) · Divider · Status Filter · Category Filter, 간격 space/md
 *   인박스 탭으로 돌아와도 검색어·스크롤이 남도록 인박스 내용은 숨기기만 한다
 *   Tab 키로 두 탭을 오간다. 인박스로 오면 Task Input에 포커스한다 (PRD 5장)
 * 패널 접기 (Figma Variant=GNB 29:73960): 아이콘 메뉴 아래 Trailing Menu의 Drawer 버튼으로 접고 편다. 접히면 아이콘 메뉴(48)만 남고 오른쪽 세로 선은 보이지 않는다.
 *   접히면 라운드가 radius/2xl(20) → radius/lg(12)로 바뀐다.
 *   접힌 상태에서는 캘린더 메뉴(Active)나 Tab 키로 다시 연다. 패널은 고정 너비라 접히는 동안 글자가 다시 줄바꿈되지 않는다
 *
 * variant 속성: Scrolled = True | False (Figma 58:97144, 251:89009)
 *   인박스 목록을 맨 아래까지 내렸으면(또는 넘치지 않으면) True, 아래에 더 있으면 False.
 *   False: 스크롤 바(61%)가 실제 스크롤 위치를 따라 움직인다. True: 스크롤 바를 숨긴다.
 *   스크롤 바는 ScrollBar가 목록 스크롤로 스스로 재고, 사용자가 스크롤하는 동안에만 나타난다.
 *   scrolled를 주면 그 상태로 고정한다(스토리용).
 * Figma 레이어 (아래 → 위)
 *   Gradient(74%): Variant마다 다르다 (값은 component-values.css의 GNB 배경·테두리)
 *     Inbox: 둘 다 숨김 / Control: 방사형 61% + 오른쪽 위 빛 179×63 52% / GNB(접힘): 방사형 61% + 위 빛 49×41 28%
 *   테두리(안쪽 Stroke): Inbox 1px 20%, Control 0.5px 32% 선형 그라데이션, 접힘은 없음. Variant가 바뀌면 서로 흐려지며 바뀐다
 *   GNB 아이콘 메뉴, Divider, Inbox
 *   Inbox > Input Area > Background: 목록 아래 64px를 덮는 페이드(배경 흐림) → 목록 위, 입력창 아래
 *   값은 component-values.css (--gnb-fade)
 * GNB 바깥 그림자: Shadow/Xlarge
 */
/** Variant가 바뀔 때 배경·테두리 레이어가 흐려지며 바뀌는 속도 (너비와 같게) */
/** 자동 시연(autoDraft) 속도: 한 글자 간격, 다 적은 뒤 보내기 전 쉼, 보내기 버튼이 눌려 보이는 시간 (ms) */
const AUTO_DRAFT_TYPE_MS = 70;
const AUTO_DRAFT_PAUSE_MS = 500;
const AUTO_DRAFT_PRESSED_MS = 180;
const GNB_FADE = "transition-opacity duration-[var(--duration-gnb-width)] ease-[var(--ease-gnb-width)] motion-reduce:transition-none";

type GnbProps = {
  /** 인박스 일정 (date가 없는 일정). 새로 추가한 일정이 맨 위 */
  inbox: Task[];
  /** 강조할 인박스 일정들 (Inbox Row Variant=Focused). 여러 개를 함께 강조할 수 있다 */
  focusedIds?: readonly string[];
  /**
   * 인박스 선택 모드 (2026-12-14): 고른 일정의 id들. null이면 선택 모드가 아니다.
   * 선택 모드면 행의 List Cell Leading Content에 Checkbox가 보이고, 아래 Task Input 자리가 Action Area(전체 선택 · N개 선택 · 취소 · 삭제)로 바뀐다.
   * 주지 않으면 Task Menu의 "선택"으로 시작한 값(lib/task-actions)을 따른다
   */
  selection?: string[] | null;
  onSelectionChange?: (selection: string[] | null) => void;
  /** 선택 모드에서 "삭제"를 눌렀을 때. 주지 않으면 삭제 확인 창(lib/task-actions)을 띄운다 */
  onDeleteSelection?: (ids: string[]) => void;
  /** 찾아갈 인박스 일정 (Task Menu "이동", Task Search 결과). 바뀌면 패널을 펴고 인박스 탭에서 그 행이 보이게 스크롤한다 */
  revealId?: string | null;
  /** Task Input에서 Enter(또는 보내기). "제목/설명"은 나눠서 넘긴다. 제목이 비면 부르지 않는다 */
  onAddTask?: (draft: TaskDraft) => void;
  /** 인박스 일정의 별을 눌렀을 때 (중요 표시 켜고 끄기) */
  onToggleStar?: (id: string) => void;
  /** Figma "Scrolled". 주면 그 상태로 고정, 없으면 목록 스크롤로 정한다 */
  scrolled?: boolean;
  /** 컨트롤 탭에 필요한 값. 없으면 컨트롤 탭은 빈 패널이다 */
  control?: GnbControl;
  /** 이 화면에 들어오면 바꿀 탭. 직전 탭에서 너비가 애니메이션되며 바뀐다 (설정 화면은 control) */
  enterTab?: GnbTab;
  /** 처음 보여 줄 탭 (스토리용) */
  defaultTab?: GnbTab;
  /** 처음에 패널을 접어 둘지 (Figma Variant=GNB, 스토리용) */
  defaultCollapsed?: boolean;
  /**
   * 패널을 접을지 바깥에서 정한다 (2026-12-14). 주지 않으면 GNB가 스스로 기억한다(Drawer 버튼).
   * 홈은 화면이 좁아지면 스스로 접고, Overlay에서 인박스 일정을 끄는 동안 잠깐 접었다가 놓으면 다시 편다
   */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Overlay = True | False (2026-12-14, 화면 가로가 --layout-compact-width보다 좁을 때).
   * True면 GNB는 접힌 너비만큼만 자리를 차지하고, 펼친 패널은 화면에 Dimmer(overlay/dimmer)를 깔고 투두리스트·타임블록 위에 뜬다.
   * 위치는 그대로(왼쪽 위). Dimmer를 누르거나 Esc를 누르면 접힌다
   */
  overlay?: boolean;
  /** 패널 접기·펼치기(Drawer) 버튼을 Disable로. 설정 화면은 패널을 늘 펼쳐 둔다 */
  drawerDisable?: boolean;
  /**
   * 컨트롤 탭에 열어 둘 현황 목록 페이지(Status List): 중요 일정 · 마감기한 임박 일정 · 미시작 일정. null이면 현황 메뉴.
   * 주지 않으면 GNB가 스스로 기억한다(현황 메뉴를 누르면 열리고 뒤로가기로 닫힌다). 주면 바깥에서 정하고 onStatusListChange로 바꾼다 (스토리에서 골라 본다)
   */
  statusList?: SummaryKind | null;
  onStatusListChange?: (statusList: SummaryKind | null) => void;
  /**
   * 현황 목록 페이지의 필터 (2026-12-10): 전체 · 인박스(날짜 없는 일정) · 투데이(날짜를 정한 일정).
   * 주지 않으면 GNB가 스스로 기억한다(페이지를 열 때마다 전체). 주면 바깥에서 정하고 onStatusListFilterChange로 바꾼다 (스토리에서 골라 본다)
   */
  statusListFilter?: StatusListFilter;
  onStatusListFilterChange?: (filter: StatusListFilter) => void;
  /** 컨트롤 탭에 control 대신 보여 줄 내용. 설정 화면은 설정 항목 메뉴(계정·화면·카테고리…)를 넣는다 */
  controlPanel?: ReactNode;
  /** 아이콘 메뉴 중 Active(Toggle Active=True)로 보일 메뉴. 홈은 캘린더, 설정 화면은 설정 */
  activeMenu?: GnbMenuName;
  /** 아이콘 메뉴 아래 도움말(?)을 눌렀을 때. 홈은 온보딩을 처음부터 다시 보여 준다 (2026-12-14) */
  onHelp?: () => void;
  /** 도움말(?) 아래 편지 버튼을 눌렀을 때. 개발자에게 메시지를 보내는 Feedback Dialog를 연다 (2026-12-16) */
  onFeedback?: () => void;
  /**
   * 첫 사용 안내 적기 단계의 자동 시연 (2026-12-15): 글을 주면 인박스 입력칸에 한 글자씩 적고,
   * 보내기 버튼이 눌린 모양을 잠깐 보인 뒤 일정을 추가한다 (Enter·보내기와 같다). null이면 아무것도 하지 않는다
   */
  autoDraft?: string | null;
  /** 아이콘 메뉴를 눌렀을 때. 화면 이동은 쓰는 쪽(페이지)이 정한다 */
  onMenuSelect?: (menu: GnbMenuName) => void;
  /** 패널 상태가 바뀔 때: 인박스 탭, 컨트롤 탭, 접힘 (홈이 인박스일 때만 너비 손잡이를 켠다, 2026-12-04) */
  onPanelChange?: (panel: GnbTab | "collapsed") => void;
  className?: string;
};

export type GnbTab = "control" | "inbox";

/**
 * 마지막으로 보던 탭. 홈 ↔ 설정처럼 페이지를 옮기면 GNB가 새로 그려지는데,
 * 이 값으로 직전 탭(=직전 너비)에서 시작해 너비가 툭 바뀌지 않게 한다. 새로고침하면 처음(defaultTab)으로 돌아간다.
 */
let lastTab: GnbTab | undefined;
/** GNB 왼쪽 아이콘 메뉴 3개 (캘린더, 보기, 설정) */
export type GnbMenuName = "calendar" | "view" | "search" | "setting";

/** GNB 컨트롤 탭 (미니 캘린더, 현황, 필터) */
export type GnbControl = {
  /** 오늘 날짜 (마감기한 임박 계산) */
  today: string;
  /** 투데이·타임블록이 보고 있는 날짜. 미니 캘린더에서 선택된다 */
  selectedDate: string;
  onSelectDate?: (date: string) => void;
  /** 타임블록이 보여 주는 기간 (시작일, 일수). 미니 캘린더의 회색 배경. 없으면 선택한 날짜가 든 주 */
  timelineStart?: string;
  timelineDays?: number;
  /** 모든 일정 (현황·필터 숫자를 센다) */
  tasks: Task[];
  categories: Category[];
  statusFilter: StatusFilter;
  onStatusFilterChange?: (filter: StatusFilter) => void;
  categoryFilter: CategoryFilter;
  onCategoryFilterChange?: (filter: CategoryFilter) => void;
  /** Category Filter 제목 옆 "관리"를 눌렀을 때. 홈은 설정 > 카테고리(/settings/category)로 간다 (2026-12-10, 이전 "카테고리 추가" +) */
  onManageCategories?: () => void;
};

export function Gnb({
  inbox,
  focusedIds = [],
  selection: selectionProp,
  onSelectionChange,
  onDeleteSelection,
  revealId = null,
  onAddTask,
  onToggleStar,
  scrolled: scrolledProp,
  control,
  defaultTab = "inbox",
  enterTab,
  drawerDisable = false,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  overlay = false,
  activeMenu = "calendar",
  onMenuSelect,
  onHelp,
  onFeedback,
  autoDraft = null,
  controlPanel,
  statusList,
  onStatusListChange,
  statusListFilter,
  onStatusListFilterChange,
  onPanelChange,
  className,
}: GnbProps) {
  const { avatarUrl } = useSettings();
  const [tab, setTab] = useState<GnbTab>(() => lastTab ?? defaultTab);
  // 현황 목록 페이지(Status List): 현황 메뉴를 누르면 컨트롤 패널 안이 그 목록으로 바뀐다 (2026-12-04). 뒤로가기로 돌아온다.
  // statusList를 주면 바깥에서 정한 페이지를 따른다. 열려 있는 동안 GNB가 투두리스트 너비로 넓어져서 여기서 기억한다 (2026-12-10)
  const [ownStatusList, setOwnStatusList] = useState<SummaryKind | null>(null);
  const statusPage = statusList !== undefined ? statusList : ownStatusList;
  const setStatusPage = (next: SummaryKind | null) => {
    if (statusList === undefined) setOwnStatusList(next);
    onStatusListChange?.(next);
  };
  const statusPageOpen = tab === "control" && !controlPanel && !!control && statusPage !== null;
  useEffect(() => {
    lastTab = tab;
  }, [tab]);
  // defaultTab이 화면에 들어온 뒤 바뀌면(로그인 사용자의 "처음 표시할 탭" 설정을 늦게 읽음) 그 탭으로 맞춘다.
  // 사용자가 이미 탭을 바꿨으면 그대로 둔다. 처음 그릴 때는 직전 탭(lastTab)을 지키려고 건너뛴다
  const tabTouched = useRef(false);
  const firstDefault = useRef(defaultTab);
  useEffect(() => {
    if (defaultTab === firstDefault.current || tabTouched.current) return;
    firstDefault.current = defaultTab;
    setTab(defaultTab);
  }, [defaultTab]);
  // enterTab: 이 화면에 들어오면 이 탭으로 바꾼다. 직전 탭에서 한 프레임 뒤에 바꿔 너비가 부드럽게 바뀐다 (탭을 눌러 바꿀 때와 같다)
  useEffect(() => {
    if (!enterTab) return;
    const id = requestAnimationFrame(() => setTab(enterTab));
    return () => cancelAnimationFrame(id);
  }, [enterTab]);
  // 접힘: collapsed를 주면 바깥 값을 따르고, 바뀔 때마다 onCollapsedChange로 알린다
  const [ownOpen, setOwnOpen] = useState(!defaultCollapsed);
  const open = collapsed !== undefined ? !collapsed : ownOpen;
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(openRef.current) : next;
    if (collapsed === undefined) setOwnOpen(value);
    onCollapsedChange?.(!value);
  };
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;
  const onPanelChangeRef = useRef(onPanelChange);
  onPanelChangeRef.current = onPanelChange;
  useEffect(() => {
    onPanelChangeRef.current?.(open ? tab : "collapsed");
  }, [open, tab]);
  const openRef = useRef(open);
  openRef.current = open;
  const [query, setQuery] = useState("");
  // 한글을 조합하는 중이면 마지막 글자를 "그 글자로 시작하는 음절"로 보고 찾는다 (lib/search.ts).
  // "케이크"를 치는 동안 "켕", "케잌"처럼 다음 자음이 받침으로 먼저 붙어도 결과가 빠졌다 돌아오지 않는다
  const [composing, setComposing] = useState(false);
  // 검색창에 포커스가 있을 때만 일정 안의 검색어를 primary/normal로 칠한다
  const [searching, setSearching] = useState(false);
  // 검색창 옆 별: 켜면 중요 표시(is_starred)한 일정만 목록에 남긴다
  const [starredOnly, setStarredOnly] = useState(false);
  // 검색: 제목이나 설명에 검색어가 들어 있는 일정만 남긴다 (대소문자·앞뒤 공백 무시). 별 필터와 함께 걸린다
  const keyword = query.trim();
  const matches = useCallback((text: string) => findKeyword(text, keyword, composing), [keyword, composing]);
  const visibleInbox = useMemo(
    () =>
      inbox.filter(
        (task) =>
          (!starredOnly || task.isStarred) &&
          (!keyword || matches(task.title).length > 0 || matches(task.description ?? "").length > 0),
      ),
    [inbox, starredOnly, keyword, matches],
  );
  // 필터(별, 검색어)로 목록이 바뀔 때: 남는 일정은 그대로, 빠지는 일정만 흐려지며 접히고, 다시 들어오는 일정은 떠오른다
  // 빠진 행을 지우기 직전에 지금 위치를 기록한다 (lib/flip recordTops). useFlip이 아래에서 만들어져 ref로 넘긴다
  const beforePrune = useRef<() => void>(undefined);
  const rows = useFilterRows(inbox, visibleInbox, beforePrune);
  // Task Detail·Task Menu가 떠 있는 인박스 일정: Inbox Row Focused (2026-12-04)
  const taskActions = useTaskActions();
  const activeTaskId = taskActions?.activeTaskId ?? null;
  // 선택 모드: prop → Task Menu "선택"으로 시작한 값. 인박스에 없는 id(옮겼거나 지운 일정)는 뺀다
  const selectionRaw = selectionProp !== undefined ? selectionProp : (taskActions?.selection ?? null);
  const selection = useMemo(
    () => selectionRaw && selectionRaw.filter((id) => inbox.some((task) => task.id === id)),
    [selectionRaw, inbox],
  );
  const selecting = selection !== null;
  const setSelection = (next: string[] | null) => {
    if (onSelectionChange) onSelectionChange(next);
    else if (selectionProp === undefined) taskActions?.setSelection(next);
  };
  const toggleSelected = (id: string) =>
    selection && setSelection(selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id]);
  const deleteSelection = () => {
    if (!selection?.length) return;
    if (onDeleteSelection) onDeleteSelection(selection);
    else taskActions?.confirmDeleteMany(selection);
  };
  // 더블클릭으로 제목을 고치는 중인 인박스 일정 (2026-12-04)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  // Task Input의 별: 켜고 적으면 새 일정에 중요 표시. 추가하면 다시 꺼진다
  const [draftStarred, setDraftStarred] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // 인박스 안에서 순서 바꾸기 (투데이 목록과 같은 방식): 행을 들면 그 자리에 놓을 자리(Inbox Row Empty, 회색 칸)가 생기고,
  // 커서를 따라 옮겨 다니며 다른 행은 미끄러져 비켜 준다. 놓으면 그 자리에 들어간다
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const lastTops = useFlip(listRef, rowRefs);
  beforePrune.current = () => recordTops(listRef, rowRefs, lastTops);
  const pointer = usePointerPosition();
  const slotRef = useRef<HTMLLIElement | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  // 놓을 자리는 처음 나타날 때만 펼쳐진다 (옮길 때마다 다시 펼쳐지지 않게, lib/flip useOpenOnce)
  useOpenOnce(slotRef, slot !== null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  // 놓을 자리를 셀 때 쓰는 행: 빠지는 중인 행과 들고 있는 행은 뺀다
  const slottable = rows.list.filter((row) => row.state !== "leave" && row.task.id !== draggingId).map((row) => row.task);
  const slotAt = (): number => {
    const y = pointer.current.y;
    const slotHeight = slot !== null ? (slotRef.current?.offsetHeight ?? 0) : 0;
    for (let i = 0; i < slottable.length; i++) {
      const row = rowRefs.current.get(slottable[i].id);
      if (!row) continue;
      // 움직이는 중인 transform과 놓을 자리 높이를 빼고, 자리가 없을 때의 위치로 비교한다
      const rect = row.getBoundingClientRect();
      const moving = new DOMMatrixReadOnly(getComputedStyle(row).transform).m42;
      const shift = slot !== null && i >= slot ? slotHeight : 0;
      if (y < rect.top - moving - shift + rect.height / 2) return i;
    }
    return slottable.length;
  };
  const { setNodeRef: setListDropRef } = useDroppable({
    id: INBOX_DROP_ID,
    data: { kind: "inbox", beforeId: slot !== null ? (slottable[slot]?.id ?? null) : null } satisfies DropData,
    // 접혀 있거나 컨트롤 탭이면 놓을 수 없다. 접힌 패널은 잘려 안 보일 뿐 제 너비로 남아 있어, 켜 두면 투두리스트 위에서 인박스가 잡힌다
    disabled: !open || tab !== "inbox",
  });
  useDndMonitor({
    onDragStart(event) {
      const data = event.active.data.current as DragData | undefined;
      if (data?.from !== "inbox") return;
      setDraggingId(data.task.id);
      const index = rows.list.filter((row) => row.state !== "leave").findIndex((row) => row.task.id === data.task.id);
      setSlot(Math.max(0, index));
    },
    onDragMove(event) {
      // 인박스에 놓을 수 있는 것: 인박스 일정(순서 바꾸기), 투데이·타임블록 일정(인박스로 되돌리기)
      const data = event.active.data.current as DragData | undefined;
      if (!data || event.over?.id !== INBOX_DROP_ID) return setSlot(null);
      const index = slotAt();
      setSlot((prev) => (prev === index ? prev : index));
    },
    onDragEnd(event) {
      const data = event.active.data.current as DragData | undefined;
      // 놓은 일정은 놓을 자리가 있던 곳에서 시작한 것으로 기록한다 (원래 자리에서 날아오지 않게)
      if (data && event.over?.id === INBOX_DROP_ID) {
        const slotTop = lastTops.current.get("drop-slot");
        if (slotTop !== undefined) lastTops.current.set(data.task.id, slotTop);
      }
      setSlot(null);
      setDraggingId(null);
    },
    onDragCancel: () => {
      setSlot(null);
      setDraggingId(null);
    },
  });
  // 목록 스크롤: 맨 위·맨 아래 도착 여부, 위 빛·그림자 세기 (스크롤 바는 ScrollBar가 스스로 잰다)
  const [scroll, setScroll] = useState({ atStart: true, atEnd: true, glow: 0, fade: 0 });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScroll({
      atStart: el.scrollTop <= 1,
      atEnd: max <= 1 || el.scrollTop >= max - 1,
      // 목록 위 여백(pt-xs)만큼 올라가면 첫 일정이 Divider에 닿는다
      glow: glowLevel(el.scrollTop, parseFloat(getComputedStyle(el).paddingTop) || 0, GNB_GLOW_OPACITY.length - 1),
      // 위 그림자: 첫 일정이 Divider에 닿는 순간부터 올라간 만큼 점점 진해진다
      fade: fadeAmount(el.scrollTop, parseFloat(getComputedStyle(el).paddingTop) || 0),
    });
  }, []);


  useEffect(() => {
    measure();
    const el = listRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, rows.list.length]);

  const scrolled = scrolledProp ?? scroll.atEnd;
  // Figma Variant: 접혔으면 GNB, 아니면 지금 탭
  const variant: "inbox" | "control" | "collapsed" = open ? tab : "collapsed";

  // Tab 키: 컨트롤 ↔ 인박스 탭 전환. 인박스로 오면 입력창에 바로 포커스한다 (PRD 5장)
  // 수정 키(Shift·Ctrl·Alt·Cmd)와 함께 누르거나 한글을 조합하는 중이면 건드리지 않는다
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.isComposing) return;
      // 화면을 덮는 창(Task Search, Alert)이 떠 있으면 탭을 바꾸지 않는다
      if (document.querySelector('[role="dialog"][aria-modal="true"], [role="alertdialog"]')) return;
      event.preventDefault();
      // 접혀 있으면 지금 탭 그대로 연다
      if (openRef.current) {
        tabTouched.current = true;
        setTab((current) => (current === "inbox" ? "control" : "inbox"));
      } else setOpenRef.current(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  // Overlay로 떠 있을 때 Esc: 패널을 접는다 (열린 팝업·입력 취소가 먼저 Esc를 썼으면 건드리지 않는다)
  useEffect(() => {
    if (!overlay || !open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      setOpenRef.current(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [overlay, open]);
  // 처음 그릴 때는 포커스하지 않는다 (입력창이 저절로 펼쳐지지 않게). 탭을 바꿨을 때만
  const tabChanged = useRef(false);
  useEffect(() => {
    if (!tabChanged.current) {
      tabChanged.current = true;
      return;
    }
    if (tab === "inbox") inputRef.current?.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement && document.activeElement.closest("aside")) {
      document.activeElement.blur();
    }
  }, [tab]);

  // 선택 모드에서 Esc: 선택 모드를 끝낸다 (열린 팝업이 먼저 Esc를 썼으면 건드리지 않는다)
  const setSelectionRef = useRef(setSelection);
  setSelectionRef.current = setSelection;
  useEffect(() => {
    if (!selecting) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      event.preventDefault();
      setSelectionRef.current(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selecting]);
  // 찾아가기(revealId): 패널을 펴고 인박스 탭으로 와서, 검색·별 필터를 풀고 그 행이 보이게 스크롤한다. 행은 Focused로 보인다(activeTaskId)
  const inboxRef = useRef(inbox);
  inboxRef.current = inbox;
  useEffect(() => {
    if (!revealId || !inboxRef.current.some((task) => task.id === revealId)) return;
    setOpenRef.current(true);
    setTab("inbox");
    setQuery("");
    setStarredOnly(false);
    // 탭이 바뀌고 필터가 풀린 뒤(다음 프레임)에 행을 찾는다
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => rowRefs.current.get(revealId)?.scrollIntoView({ block: "center", behavior: "smooth" })),
    );
    return () => cancelAnimationFrame(id);
  }, [revealId]);

  // 추가 후에도 입력창에 포커스를 남겨 연속으로 적을 수 있게 한다 (PRD 5장)
  const addDraft = (text: string) => {
    inputRef.current?.focus();
    const parsed = parseTaskInput(text);
    if (!parsed) return;
    onAddTask?.(draftStarred ? { ...parsed, isStarred: true } : parsed);
    setDraft("");
    setDraftStarred(false);
    // 새 일정은 맨 위에 오므로 목록을 맨 위로 올린다
    listRef.current?.scrollTo({ top: 0 });
  };
  const submitDraft = () => addDraft(draft);

  // 자동 시연(autoDraft): 한 글자씩 적고 → 잠깐 쉬고 → 보내기 버튼 눌림 → 추가
  const inputAreaRef = useRef<HTMLDivElement>(null);
  const addDraftRef = useRef(addDraft);
  addDraftRef.current = addDraft;
  useEffect(() => {
    if (!autoDraft) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let typed = 0;
    let timer = 0;
    let button: HTMLElement | null = null;
    const press = () => {
      button = inputAreaRef.current?.querySelector<HTMLElement>('button[aria-label="추가"]') ?? null;
      // Icon Button의 인터랙션 레이어를 Pressed로 (interaction 클래스의 data-interaction)
      button?.setAttribute("data-interaction", "pressed");
      timer = window.setTimeout(() => {
        button?.removeAttribute("data-interaction");
        addDraftRef.current(autoDraft);
      }, AUTO_DRAFT_PRESSED_MS);
    };
    const typeNext = () => {
      typed = reduce ? autoDraft.length : typed + 1;
      setDraft(autoDraft.slice(0, typed));
      timer = window.setTimeout(typed < autoDraft.length ? typeNext : press, typed < autoDraft.length ? AUTO_DRAFT_TYPE_MS : AUTO_DRAFT_PAUSE_MS);
    };
    inputRef.current?.focus({ preventScroll: true });
    timer = window.setTimeout(typeNext, AUTO_DRAFT_TYPE_MS);
    return () => {
      window.clearTimeout(timer);
      button?.removeAttribute("data-interaction");
    };
  }, [autoDraft]);

  const aside = (
    <aside
      data-scrolled={scrolled}
      className={[
        "isolate flex h-full shrink-0 overflow-clip bg-background-elevated shadow-xlarge",
        // Overlay: 자리(접힌 너비) 위에 떠서 오른쪽으로 펼쳐진다. 화면 가로에서 --layout-gnb-overlay-margin을 뺀 너비를 넘지 않는다
        overlay ? "absolute inset-y-0 left-0 max-w-[calc(100vw-var(--layout-gnb-overlay-margin))]" : "relative",
        "transition-[width,border-radius] duration-[var(--duration-gnb-width)] ease-[var(--ease-gnb-width)] motion-reduce:transition-none",
        // 접히면 라운드 radius/lg(12), 펼치면 radius/2xl(20)
        // 현황 목록 페이지가 열리면 투두리스트 너비(w-today)로 넓어지고, 뒤로 가면 컨트롤 탭 너비로 돌아온다
        !open
          ? "w-gnb-collapsed rounded-lg"
          : cn("rounded-2xl", tab === "control" ? (statusPageOpen ? "w-today" : "w-gnb-control") : "w-gnb"),
        className,
      ].join(" ")}
    >
      {/* Gradient (74%): 패널 배경 위, 내용 아래 (-z). Variant에 맞는 레이어만 보인다 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[var(--opacity-74)]">
        {/* Rectangle 2: 방사형 (Control·접힘) */}
        <span
          className={cn(
            "absolute inset-0 bg-[url(/assets/gnb-gradient.svg)] bg-[length:100%_100%]",
            GNB_FADE,
            variant === "inbox" ? "opacity-0" : "opacity-[var(--opacity-61)]",
          )}
        />
        {/* Rectangle 1: Control 오른쪽 위 빛 */}
        <span
          className={cn(
            "absolute top-0 right-0 h-[var(--size-gnb-glow-control-h)] w-[var(--size-gnb-glow-control-w)] rounded-tr-2xl bg-fill-alternative blur-[var(--blur-gnb-glow-rect)]",
            GNB_FADE,
            variant === "control" ? "opacity-[var(--opacity-52)]" : "opacity-0",
          )}
        />
        {/* Rectangle 1: 접힘 위 빛 (아이콘 메뉴 너비 전체) */}
        <span
          className={cn(
            "absolute top-0 left-0 h-[var(--size-gnb-glow-collapsed-h)] w-control-xl rounded-tr-lg bg-fill-alternative blur-[var(--blur-gnb-glow-rect)]",
            GNB_FADE,
            variant === "collapsed" ? "opacity-[var(--opacity-28)]" : "opacity-0",
          )}
        />
      </div>

      {/* 투데이 패널과 같은 아웃라인 (사용자 요청, Figma GNB에는 없음):
          안쪽 흰 그림자(10%, 흐림 2)를 내용 위에 그려 네 변 모두 잇고, 위 두 모서리에 0.5px 테두리 빛.
          모서리 빛은 접힌 상태(48)에서는 겹치므로 숨긴다 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[var(--shadow-today-panel-inner)]"
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-30 h-[var(--size-today-corner-left-h)] w-[var(--size-today-corner-left-w)] bg-[url(/assets/today-header-corner-left.svg)] bg-no-repeat",
          GNB_FADE,
          variant === "collapsed" && "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0 right-0 z-30 h-[var(--size-today-corner-right-h)] w-[var(--size-today-corner-right-w)] bg-[url(/assets/today-header-corner-right.svg)] bg-no-repeat",
          GNB_FADE,
          variant === "collapsed" && "opacity-0",
        )}
      />

      {/* 테두리: Inbox 1px, Control 0.5px (접힘은 없음) */}
      <span
        aria-hidden
        className={cn("gradient-border z-10 [--gradient-border:var(--gnb-border-inbox)]", GNB_FADE, variant === "inbox" ? "opacity-100" : "opacity-0")}
      />
      <span
        aria-hidden
        className={cn(
          "gradient-border z-10 [--gradient-border-width:var(--size-gnb-border-control)] [--gradient-border:var(--gnb-border-control)]",
          GNB_FADE,
          variant === "control" ? "opacity-100" : "opacity-0",
        )}
      />

      {/* 아이콘 메뉴 */}
      <nav className="flex w-control-xl shrink-0 flex-col items-center justify-between px-xs pt-2xl pb-3xl">
        <div className="flex flex-col items-center gap-5xl">
          {/* 로그인하면 구글 프로필 사진, 없으면 기본 모양 */}
          <Avatar src={avatarUrl ?? undefined} />
          {/* Toggle 4개(캘린더·보기·검색·설정), 간격 space/xl (Figma Home: 캘린더만 Active=True) */}
          <div className="flex flex-col items-center gap-xl">
            {/* 캘린더: 패널이 접혀 있으면 다시 연다. Active는 activeMenu로 정한다 (홈 캘린더, 설정 화면 설정) */}
            <Toggle
              active={activeMenu === "calendar"}
              ariaLabel="캘린더"
              icon="calendar"
              aria-expanded={open}
              onClick={() => {
                setOpen(true);
                onMenuSelect?.("calendar");
              }}
            />
            {/* 보기: 아직 기능이 없어 Disable. 마우스를 올리면 브라우저 기본 툴팁 "Coming soon" (2026-12-16) */}
            <Toggle disable ariaLabel="보기" icon="grid" title="Coming soon" />
            {/* 검색 (2026-12-14): 전체 일정 검색(Task Search)을 화면 가운데에 띄운다. 설정 아이콘 위 */}
            <Toggle
              active={activeMenu === "search"}
              ariaLabel="일정 검색"
              icon="search"
              onClick={() => {
                taskActions?.openSearch();
                onMenuSelect?.("search");
              }}
            />
            <Toggle
              active={activeMenu === "setting"}
              ariaLabel="설정"
              icon="setting"
              onClick={() => onMenuSelect?.("setting")}
            />
          </div>
        </div>
        {/* Trailing Menu: Drawer(패널 접기·펼치기, Assistive 61%) 위, 도움말·편지(메시지 보내기) 아래, 간격 space/xl. 모든 GNB Variant에서 같은 자리 */}
        <div className="flex flex-col items-center gap-xl">
          {/* Drawer: drawerDisable이면 Icon Button Disable=True (아이콘 label/disable, 누를 수 없음). 설정 화면은 패널을 접지 않는다 */}
          <IconButton
            variant="assistive"
            ariaLabel={open ? "패널 접기" : "패널 펼치기"}
            aria-expanded={open}
            disable={drawerDisable}
            onClick={() => setOpen((current) => !current)}
            icon="drawer"
            opacity={drawerDisable ? undefined : 61}
          />
          <IconButton
            variant="tertiary"
            ariaLabel="도움말"
            data-onboarding="help"
            onClick={onHelp}
            icon="question"
            opacity={52}
          />
          {/* 개발자에게 메시지 보내기 (Figma Icon/Normal/Letter 7:6302): 도움말과 같은 Tertiary 52%, 간격 space/xl (2026-12-16) */}
          <IconButton
            variant="tertiary"
            ariaLabel="개발자에게 메시지 보내기"
            onClick={onFeedback}
            icon="letter"
            opacity={52}
          />
        </div>
      </nav>

      <Divider vertical opacity={28} />

      {/* 인박스·컨트롤 패널 */}
      <section
        inert={!open}
        aria-hidden={!open || undefined}
        className={[
          "flex shrink-0 flex-col gap-md pt-2xl",
          tab === "control" ? (statusPageOpen ? "w-gnb-status-panel" : "w-gnb-control-panel") : "w-gnb-panel",
          // Overlay: 화면보다 넓어지지 않게 패널도 같이 줄인다 (GNB 최대 너비 - 아이콘 메뉴 - 세로 선)
          overlay &&
            "max-w-[calc(100vw-var(--layout-gnb-overlay-margin)-var(--layout-gnb-collapsed-width)-var(--size-hairline))]",
        ].join(" ")}
      >
        <header className="flex items-center justify-between px-sm">
          {/* data-onboarding: 첫 사용 안내를 처음 끝낸 뒤 "Tab 버튼으로 전환" 넛지가 가리키는 자리 (2026-12-16) */}
          <div data-onboarding="panel-switch" className="flex">
          <SegmentedControl
            className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
            ariaLabel="패널 전환"
            value={tab}
            onChange={(next: GnbTab) => {
              tabTouched.current = true;
              setTab(next);
            }}
          >
            <Segment value="control" label="컨트롤" />
            <Segment value="inbox" label="인박스" />
          </SegmentedControl>
          </div>
        </header>

        {/* 컨트롤 탭: 화면마다 내용이 다르다. 홈은 미니 캘린더·현황·필터, 설정 화면은 설정 항목 메뉴(controlPanel) */}
        {tab === "control" && (
          // 컨트롤 탭 내용이 나타날 때 살짝 떠오른다 (탭 전환, 홈 ↔ 설정 이동)
          <div className="flex min-h-0 flex-1 animate-panel-enter flex-col">
            {controlPanel ??
              (control && (
                <ControlPanel
                  {...control}
                  statusList={statusPage}
                  onStatusListChange={setStatusPage}
                  statusListFilter={statusListFilter}
                  onStatusListFilterChange={onStatusListFilterChange}
                />
              ))}
          </div>
        )}

        {/* 인박스 내용: 컨트롤 탭에서는 숨기기만 해 검색어·스크롤을 남긴다 */}
        <div className={tab === "inbox" ? "contents" : "hidden"}>
        <div className="flex items-center gap-sm px-sm">
          <TextField
            ariaLabel="일정 검색"
            placeholder="일정을 검색하세요"
            leadingIcon="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
            onFocus={() => setSearching(true)}
            onBlur={() => setSearching(false)}
          />
          {/* 중요 일정만 보기. 켜면 아래 목록에 별 표시한 일정만 남는다 (꺼짐 61%, 켜짐 100%는 컴포넌트가 정한다) */}
          <FavoriteToggle ariaLabel="중요 일정만 보기" active={starredOnly} onActiveChange={setStarredOnly} />
        </div>

        {/* Trailing Content: Divider · Inbox List · Input Area (Figma 58:98625, 간격 space/xs)
            Divider와 목록 사이 간격은 목록 안 위 여백(pt-xs)으로 옮겼다. 올린 일정이 Divider 바로 아래까지 올라가 중간에 끊겨 보이지 않게 */}
        <div className="relative flex min-h-0 flex-1 flex-col">
          {/* 스크롤 빛 (투데이 패널 Header > Gradient와 같은 효과, 사용자 요청): 목록을 올리면 Divider 위(검색창 쪽) 왼쪽 아래에
              은은한 흰 빛. Divider 위 영역으로 잘리고, 글자·버튼 뒤. 단계는 lib/scrollGlow.ts */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full -z-10 h-[var(--size-gnb-scroll-glow-area-h)] overflow-clip">
            <span
              className={cn(
                "absolute h-[var(--size-today-header-glow-h)] w-[var(--size-today-header-glow-w)] rounded-full bg-fill-disable blur-[var(--blur-today-header-glow)]",
                "transition-opacity duration-[var(--duration-scrollbar)] ease-out motion-reduce:transition-none",
                GNB_GLOW_OPACITY[scroll.glow],
              )}
              style={{ left: "var(--space-today-header-glow-left)", top: "var(--space-today-header-glow-top)" }}
            />
          </div>
          {/* Divider는 위 페이드보다 위에 둬서 스크롤해도 가려지지 않게 한다 */}
          <Divider opacity={35} className="relative z-20" />
          <div className="relative min-h-0 flex-1">
            {/* 위 페이드 (Figma Trailing Content > Background 274:25405를 고친 것): 목록이 잘리는 윗변에서 시작해 48px(space/3xl).
                윗변에서 background/elevated로 완전히 덮고 82% 지점에서 투명 → 위로 넘어가는 일정이 잘린 자국 없이 사라진다.
                (Figma처럼 Divider부터 시작하면 목록 윗변에서 덜 덮여 글자가 뚝 잘려 보였고, 배경 흐림은 흰 글자를 번지게 해서 뺐다)
                첫 일정이 Divider에 닿는 순간부터 올라간 만큼 점점 진해진다 (lib/scrollGlow.ts fadeAmount) */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3xl bg-[image:var(--gnb-fade-top-shadow),var(--gnb-fade-top-gradient)] [mask-image:var(--gnb-fade-top-mask)]"
              style={{ opacity: scroll.fade }}
            />
            {/* Inbox List: 왼쪽 space/xs, 오른쪽 space/2xs (Figma Scrolled=False).
                아래는 페이드(64)만큼 여백을 둬 맨 아래까지 내리면 마지막 일정이 가려지지 않는다 */}
            <ul
              ref={(el) => {
                listRef.current = el;
                setListDropRef(el);
              }}
              onScroll={measure}
              className="flex h-full flex-col overflow-y-auto pt-xs pr-2xs pl-xs pb-5xl [scrollbar-width:none]"
            >
              {(() => {
                const items = rows.list.map(({ task, state }) => (
                <li
                  key={task.id}
                  data-onboarding="inbox-row"
                  data-task-id={task.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(task.id, el);
                    else rowRefs.current.delete(task.id);
                  }}
                  aria-hidden={state === "leave" || undefined}
                  className={cn(
                    state === "enter" && "grid animate-inbox-filter motion-reduce:animate-none",
                    state === "leave" && "pointer-events-none grid animate-inbox-filter-out",
                    // 들고 있는 행은 제자리에서 높이 0으로 숨긴다 (지우면 손에 든 모양의 위치·크기를 잴 수 없다)
                    task.id === draggingId && "invisible h-0 overflow-hidden",
                  )}
                >
                  {/* 들어오고 빠질 때 행 높이가 펼쳐지고 접히도록, 그동안만 안을 자른다 */}
                  <div className={state === "stay" ? undefined : "min-h-0 overflow-clip"}>
                  {editingId === task.id ? (
                    // 더블클릭: 행 자리에 TextField(Underline). "제목/설명". Enter·바깥 클릭 저장, Esc 취소
                    <InboxRow>
                      <InlineTitleField task={task} onDone={() => setEditingId(null)} />
                    </InboxRow>
                  ) : selecting ? (
                    // 선택 모드: 행 어디를 눌러도 고르고 푼다(별은 그대로 동작). 끌 수 없고 Task Detail·Task Menu도 뜨지 않는다
                    <div
                      className="cursor-pointer"
                      onClick={(e) => {
                        if (!(e.target as HTMLElement).closest("button, [role=checkbox]")) toggleSelected(task.id);
                      }}
                    >
                      <InboxRow variant={selection.includes(task.id) ? "focused" : "default"}>
                        <TaskItem
                          type="inbox"
                          selectable
                          selected={selection.includes(task.id)}
                          onSelect={() => toggleSelected(task.id)}
                          title={highlight(task.title, matches(task.title), searching)}
                          caption={taskCaption(task, control?.today ?? new Date().toLocaleDateString("sv-SE"), task.description && highlight(task.description, matches(task.description), searching))}
                          favorite={task.isStarred}
                          onFavoriteChange={() => onToggleStar?.(task.id)}
                        />
                      </InboxRow>
                    </div>
                  ) : (
                    // 클릭 → Task Detail(GNB 오른쪽), 우클릭 → Task Menu (lib/task-actions)
                    <InboxRowPointer taskId={task.id} onDoubleClick={() => setEditingId(task.id)}>
                      <DraggableInboxRow task={task} focused={focusedIds.includes(task.id) || task.id === activeTaskId} disabled={state === "leave"}>
                        <TaskItem
                          type="inbox"
                          title={highlight(task.title, matches(task.title), searching)}
                          caption={taskCaption(task, control?.today ?? new Date().toLocaleDateString("sv-SE"), task.description && highlight(task.description, matches(task.description), searching))}
                          favorite={task.isStarred}
                          onFavoriteChange={() => onToggleStar?.(task.id)}
                        />
                      </DraggableInboxRow>
                    </InboxRowPointer>
                  )}
                  </div>
                </li>
                ));
                if (slot !== null) {
                  // 놓을 자리: 펼쳐지며 나타나고, 커서를 따라 옮길 때는 다른 행처럼 미끄러진다
                  const before = slottable[slot]?.id;
                  const at = before ? items.findIndex((item) => item.key === before) : items.length;
                  items.splice(at < 0 ? items.length : at, 0,
                    <li
                      key="drop-slot"
                      ref={(el) => {
                        slotRef.current = el;
                        if (el) rowRefs.current.set("drop-slot", el);
                        else rowRefs.current.delete("drop-slot");
                      }}
                      className="grid"
                    >
                      <div className="min-h-0 overflow-clip">
                        {/* 놓을 자리: + 아이콘 없이 회색 칸만 (Inbox Row Empty) */}
                        <InboxRow variant="empty" />
                      </div>
                    </li>,
                  );
                }
                return items;
              })()}
            </ul>
            {/* 빈 상태 (2026-12-10): 인박스에 일정이 하나도 없으면 안내 문구. 검색·중요 필터로 거른 결과가 없을 때는 문구가 다르다.
                목록 위에 겹쳐 놓고 누르는 것을 막지 않는다(끌어 놓을 자리는 목록 그대로) */}
            {rows.list.length === 0 && slot === null && (
              <div className="pointer-events-none absolute inset-0 flex animate-panel-enter flex-col items-center justify-center pb-5xl">
                {inbox.length === 0 ? (
                  <EmptyView
                    variant="empty"
                    title="일정이 없어요"
                    description={
                      <>
                        떠오른 일을 아래 입력창에 적어 보세요.
                        <br />
                        날짜는 나중에 정해도 괜찮아요.
                      </>
                    }
                  />
                ) : (
                  <EmptyView variant="no-result" title="찾는 일정이 없어요" />
                )}
              </div>
            )}
            {/* Input Area > Background (Figma 166:73343): 목록 아래 64px 페이드. 입력창 뒤에 늘 깔린다.
                흐림을 한 번에 깔면 위쪽 경계에 선이 생겨서, 흐림도 색처럼 위에서 아래로 서서히 세지게 마스크를 씌운다 */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-5xl">
              <div className="absolute inset-0 backdrop-blur-[var(--blur-gnb-fade)] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
              <div className="absolute inset-0 bg-[image:var(--gnb-fade-gradient)]" />
            </div>
            {/* 스크롤 바 (61%): 사용자가 스크롤하는 동안만. Scrolled=True(맨 아래)면 숨긴다 */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
                scrolled && "opacity-0",
              )}
            >
              <ScrollBar target={listRef} />
            </div>
          </div>

          {selecting ? (
            // 선택 모드 (2026-12-14): Task Input 자리에 Action Area. 전체 선택은 지금 목록에 보이는(검색·별로 거른) 일정을 고른다
            <ResourceActionArea
              variant="panel"
              leadingContent={
                <div className="flex items-center gap-sm">
                  <CheckboxItem
                    size="small"
                    tight
                    label="전체 선택"
                    checked={visibleInbox.length > 0 && visibleInbox.every((task) => selection.includes(task.id))}
                    onCheckedChange={(checked) => setSelection(checked ? visibleInbox.map((task) => task.id) : [])}
                  />
                  {selection.length > 0 && (
                    <span className="typo-label-2-regular whitespace-nowrap text-label-alternative">{selection.length}개 선택</span>
                  )}
                </div>
              }
              trailingContent={
                <div className="flex items-center gap-md">
                  <TextButton variant="assistive" onClick={() => setSelection(null)}>
                    취소
                  </TextButton>
                  <TextButton variant="assistive" negative disable={selection.length === 0} onClick={deleteSelection}>
                    삭제
                  </TextButton>
                </div>
              }
            />
          ) : (
            <div ref={inputAreaRef} data-onboarding="input" className="flex flex-col justify-end px-xs pt-xs pb-xl">
              <TaskInput
                value={draft}
                onValueChange={setDraft}
                onSubmit={submitDraft}
                inputRef={inputRef}
                favorite={draftStarred}
                onFavoriteChange={setDraftStarred}
              />
            </div>
          )}
        </div>
        </div>
      </section>
    </aside>
  );
  if (!overlay) return aside;
  return (
    // Overlay: 접힌 너비만큼만 자리를 차지한다. Dimmer와 패널은 다른 패널(투두리스트·타임블록)과 그 사이 손잡이보다 위
    <div className="relative z-40 h-full w-gnb-collapsed shrink-0">
      {/* Dimmer: 펼쳤을 때만. 누르면 접힌다. 접히는 동안 흐려지며 사라진다 */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 bg-overlay-dimmer transition-opacity duration-[var(--duration-gnb-width)] ease-[var(--ease-gnb-width)] motion-reduce:transition-none",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      {aside}
    </div>
  );
}

type FilterRow = { task: Task; state: "stay" | "enter" | "leave" };

/**
 * 인박스 행 하나를 끌 수 있게 한다 (PRD 5장: 행을 끌어 투데이나 타임블록에 놓는다).
 * 끄는 동안 손에는 Task Item Pressed가 들리고(Home의 DragOverlay), 원래 자리는 목록이 접어 두고 놓을 자리(회색 칸)를 보여 준다.
 */
function DraggableInboxRow({
  task,
  focused,
  disabled,
  children,
}: {
  task: Task;
  focused: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: dragId("inbox", task.id),
    data: { task, from: "inbox" } satisfies DragData,
    disabled,
  });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className="cursor-grab touch-none outline-none">
      <InboxRow variant={focused ? "focused" : "default"}>{children}</InboxRow>
    </div>
  );
}

/** 인박스 행의 클릭·더블클릭·우클릭 (드래그 손잡이 바깥에서 받는다) */
function InboxRowPointer({ taskId, onDoubleClick, children }: { taskId: string; onDoubleClick: () => void; children: ReactNode }) {
  const handlers = useTaskPointer(taskId, { onDoubleClick, menuSource: "inbox" });
  return <div {...handlers}>{children}</div>;
}

/** 더블클릭한 인박스 행의 "제목/설명" 입력칸 (TextField Underline, Figma 21:47547) */
function InlineTitleField({ task, onDone }: { task: Task; onDone: () => void }) {
  const field = useInlineTitleEdit(task, onDone);
  return <TextField variant="underline" textDisplay="wrap" {...field} />;
}

/**
 * 필터로 걸러진 목록을 화면에 그릴 행으로 바꾼다.
 *   stay: 계속 보이는 일정 (애니메이션 없음)
 *   enter: 필터가 풀려 다시 들어온 일정 (떠오르며 나타남). 방금 새로 추가한 일정은 enter가 아니라 stay
 *   leave: 필터에 걸려 빠지는 일정. 원래 자리에서 흐려지며 접히고, --duration-inbox-filter가 지나면 지운다
 *     (animationend는 탭이 가려져 있으면 늦게 오거나 안 와서 시간으로 지운다)
 * 움직임을 줄이는 설정이면 빠지는 일정을 바로 지운다.
 */
function useFilterRows(inbox: Task[], visible: Task[], beforePrune?: RefObject<(() => void) | undefined>) {
  const [list, setList] = useState<FilterRow[]>(() => visible.map((task) => ({ task, state: "stay" })));
  const knownIds = useRef(new Set(inbox.map((task) => task.id)));

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visibleIds = new Set(visible.map((task) => task.id));
    const known = knownIds.current;
    setList((prev) => {
      const shown = new Set(prev.filter((row) => row.state !== "leave").map((row) => row.task.id));
      // 빠지는 일정은 바로 앞에 남는 일정 뒤에 붙여 원래 자리를 지킨다 (null = 맨 앞)
      const leavingAfter = new Map<string | null, FilterRow[]>();
      let anchor: string | null = null;
      for (const row of prev) {
        if (visibleIds.has(row.task.id)) {
          anchor = row.task.id;
        } else if (!reduceMotion) {
          const leaving: FilterRow = { task: row.task, state: "leave" };
          leavingAfter.set(anchor, [...(leavingAfter.get(anchor) ?? []), leaving]);
        }
      }
      const next: FilterRow[] = [...(leavingAfter.get(null) ?? [])];
      for (const task of visible) {
        const state = shown.has(task.id) || !known.has(task.id) ? "stay" : "enter";
        next.push({ task, state }, ...(leavingAfter.get(task.id) ?? []));
      }
      return next;
    });
    knownIds.current = new Set(inbox.map((task) => task.id));

    // 빠지는 애니메이션이 끝날 즈음 leave 행을 지운다. 그사이 다시 들어온 일정은 leave가 아니라 남는다
    // 지우기 전에 접힌 뒤의 위치를 기록해, 지우는 렌더의 FLIP이 접히기 전 위치에서 다시 출발하지 않게 한다
    const timer = setTimeout(() => {
      beforePrune?.current?.();
      setList((prev) => prev.filter((row) => row.state !== "leave" || visibleIds.has(row.task.id)));
    }, cssDuration("--duration-inbox-filter"));
    return () => clearTimeout(timer);
  }, [inbox, visible, beforePrune]);

  return { list };
}

/**
 * 문구에서 검색어가 나온 자리(ranges)를 감싼다. active면 primary/normal, 아니면 원래 글자색으로
 * --duration-inbox-filter 동안 부드럽게 바뀐다. 나온 자리가 없으면 문구를 그대로 돌려준다.
 */
function highlight(text: string, ranges: MatchRange[], active: boolean): ReactNode {
  if (ranges.length === 0) return text;
  const parts: ReactNode[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    if (start > from) parts.push(text.slice(from, start));
    parts.push(
      <span
        key={start}
        className={[
          "transition-colors duration-[var(--duration-inbox-filter)] ease-[var(--ease-inbox-filter)] motion-reduce:transition-none",
          active ? "text-primary-normal" : "text-current",
        ].join(" ")}
      >
        {text.slice(start, end)}
      </span>,
    );
    from = end;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

const STATUS_ROWS: Array<{ status: TaskStatus; label: string }> = [
  { status: "not_started", label: "미완료한 일정" },
  { status: "in_progress", label: "진행중인 일정" },
  { status: "completed", label: "완료한 일정" },
];

/**
 * GNB > Control (Figma 14:26499) — 헤더 아래 내용
 *   Calendar_Small
 *   Divider (28%)
 *   Menu(현황): 좌우 space/2xs, List Cell 3개 (숫자 + ┗ Chevron). 누르면 패널 안이 그 목록 페이지(Status List)로 바뀐다 (PRD 5장)
 *   Divider (28%)
 *   Status Filter / Category Filter: 좌우 space/2xs, 제목과 목록 간격 space/xs
 *     Title: Label 2/Bold label/normal, 위아래 space/2xs, 왼쪽 space/xs, 오른쪽 space/md
 *       Category Filter Title 오른쪽: "관리" Text Button(Assistive. 누르면 설정 > 카테고리, 2026-12-10), 이때 오른쪽 여백 space/sm
 *     List Cell: Leading Checkbox(Checkbox Item의 리소스) + Trailing 숫자. 줄 어디를 눌러도 체크가 바뀐다
 *   숫자는 일정에서 센다 (PRD 4장): 상태·카테고리는 날짜가 있는 일정(투데이·타임블록)만
 */
function ControlPanel({
  today,
  selectedDate,
  onSelectDate,
  timelineStart,
  timelineDays,
  tasks,
  categories,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onManageCategories,
  statusList,
  onStatusListChange,
  statusListFilter,
  onStatusListFilterChange,
}: GnbControl & Pick<GnbProps, "statusList" | "onStatusListChange" | "statusListFilter" | "onStatusListFilterChange">) {
  const summary = taskSummary(tasks, today);
  const scheduled = tasks.filter((t) => t.date);
  // 열린 현황 목록 페이지는 GNB가 기억한다 (너비가 같이 바뀐다)
  const page = statusList ?? null;
  // 필터: 페이지를 열 때마다 전체에서 시작한다. statusListFilter를 주면 바깥에서 정한 값을 따른다
  const [ownFilter, setOwnFilter] = useState<StatusListFilter>("all");
  const filter = statusListFilter ?? ownFilter;
  const setFilter = (next: StatusListFilter) => {
    if (statusListFilter === undefined) setOwnFilter(next);
    onStatusListFilterChange?.(next);
  };
  const setPage = (next: SummaryKind | null) => {
    if (next) setFilter("all");
    onStatusListChange?.(next);
  };
  // 컨트롤 패널 스크롤: 올라간 만큼 위 빛·페이드가 진해진다 (현황 목록·인박스와 같은 값)
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ glow: 0, fade: 0 });
  const measureScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setScroll({ glow: glowLevel(el.scrollTop, 0, GNB_GLOW_OPACITY.length - 1), fade: fadeAmount(el.scrollTop) });
  };
  if (page) {
    return (
      <StatusList
        kind={page}
        filter={filter}
        onFilterChange={setFilter}
        tasks={tasks}
        today={today}
        categories={categories}
        onBack={() => setPage(null)}
      />
    );
  }
  const count = (n: number) => (
    <Number className="ml-lg">
      {n}
    </Number>
  );

  return (
    // 스크롤 효과 (2026-12-14): 인박스 검색창 아래와 같은 위 페이드·은은한 빛(올라간 만큼), 스크롤하는 동안 Scroll Bar
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full -z-10 h-[var(--size-gnb-scroll-glow-area-h)] overflow-clip">
        <span
          className={cn(
            "absolute h-[var(--size-today-header-glow-h)] w-[var(--size-today-header-glow-w)] rounded-full bg-fill-disable blur-[var(--blur-today-header-glow)]",
            "transition-opacity duration-[var(--duration-scrollbar)] ease-out motion-reduce:transition-none",
            GNB_GLOW_OPACITY[scroll.glow],
          )}
          style={{ left: "var(--space-today-header-glow-left)", top: "var(--space-today-header-glow-top)" }}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3xl bg-[image:var(--gnb-fade-top-shadow),var(--gnb-fade-top-gradient)] [mask-image:var(--gnb-fade-top-mask)]"
        style={{ opacity: scroll.fade }}
      />
      {/* 스크롤하면 위 그림자가 생기는 자리에 얇은 Divider (2026-12-15). 맨 위에서는 보이지 않는다 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 transition-opacity duration-[var(--duration-scrollbar)] ease-out motion-reduce:transition-none"
        style={{ opacity: scroll.fade > 0 ? 1 : 0 }}
      >
        <Divider opacity={28} />
      </div>
      <ScrollBar target={scrollRef} />
    <div ref={scrollRef} onScroll={measureScroll} className="flex min-h-0 flex-1 flex-col gap-md overflow-y-auto pb-xl [scrollbar-width:none]">
      <CalendarSmall selectedDate={selectedDate} today={today} rangeStart={timelineStart} rangeDays={timelineDays} onSelectDate={onSelectDate} />
      <Divider opacity={28} />

      <div className="flex flex-col px-2xs" role="list" aria-label="현황">
        {SUMMARY_MENUS.map(({ kind, label }) => (
          <ListCell
            key={kind}
            role="listitem"
            verticalAlign="center"
            label={label}
            trailingContent={count(summary[kind])}
            chevron
            className="cursor-pointer"
            tabIndex={0}
            onClick={() => setPage(kind)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPage(kind);
              }
            }}
          />
        ))}
      </div>
      <Divider opacity={28} />

      <FilterGroup title="일정 상태">
        {STATUS_ROWS.map(({ status, label }) => (
          <FilterRow
            key={status}
            label={label}
            checked={statusFilter[status]}
            count={scheduled.filter((t) => t.status === status).length}
            onToggle={() => onStatusFilterChange?.({ ...statusFilter, [status]: !statusFilter[status] })}
          />
        ))}
      </FilterGroup>

      <FilterGroup
        title="카테고리"
        action={
          <TextButton variant="assistive" onClick={onManageCategories}>
            관리
          </TextButton>
        }
      >
        {categories.map((category) => (
          <FilterRow
            key={category.id}
            label={category.name}
            color={`var(--${category.color})`}
            checked={categoryFilter[category.id] !== false}
            count={scheduled.filter((t) => t.categoryId === category.id).length}
            onToggle={() =>
              onCategoryFilterChange?.({ ...categoryFilter, [category.id]: categoryFilter[category.id] === false })
            }
          />
        ))}
      </FilterGroup>
    </div>
    </div>
  );
}

/** 현황 메뉴 (PRD 5장: 중요 일정, 마감기한 임박 일정, 미시작 일정) */
const SUMMARY_MENUS: { kind: SummaryKind; label: string; empty: string }[] = [
  { kind: "starred", label: "중요 일정", empty: "중요 표시한 일정이 없어요" },
  { kind: "dueSoon", label: "마감기한 임박 일정", empty: "마감이 다가온 일정이 없어요" },
  { kind: "notStarted", label: "미시작 일정", empty: "시작하지 않은 일정이 없어요" },
];

/** 현황 목록 페이지의 필터 (2026-12-10): 전체 · 인박스(날짜 없는 일정) · 투데이(날짜를 정한 일정) */
export type StatusListFilter = "all" | "inbox" | "today";
const STATUS_LIST_FILTERS: { value: StatusListFilter; label: string; empty?: string }[] = [
  { value: "all", label: "전체" },
  { value: "inbox", label: "인박스", empty: "인박스에는 해당하는 일정이 없어요" },
  { value: "today", label: "투데이", empty: "날짜를 정한 일정 중에는 없어요" },
];

/**
 * Status List (GNB 컨트롤 패널 안 현황 목록 페이지, 2026-12-04 결정. PRD 5장 "현황 메뉴")
 *   열려 있는 동안 GNB가 투두리스트 너비(w-today)로 넓어진다 (2026-12-10)
 *   Header: 뒤로가기(Icon Button Tertiary, Arrows Left) + 제목(Body 1/Bold label/normal, 중요 일정은 옆에 별 아이콘) + 개수(Number), 왼쪽 space/sm
 *   필터(Segmented Control): 전체 · 인박스 · 투데이. 미시작 일정은 날짜를 정한 일정만 세므로 필터가 없다
 *   Divider (28%)
 *   목록: Task Item(Today) 행. 보조 문구 = 날짜 · 시간 (마감기한 임박은 D-day 먼저 status/negative로, 날짜 없으면 "인박스"), 색 = 카테고리
 *     체크박스로 상태, 별로 중요(중요 일정 목록은 모두 중요 일정이라 행의 별을 뺀다), 누르면 Task Detail, 우클릭 Task Menu (lib/task-actions)
 *     일정이 바뀌어 조건에서 빠지면 목록에서도 빠진다 (숫자와 같은 규칙 lib/tasks summaryTasks)
 *     넘치면 인박스 목록과 같은 효과: 위 페이드 + Divider 위 은은한 빛(올라간 만큼), 아래 페이드, 스크롤하는 동안 Scroll Bar
 *   비었으면 안내 문구(Label 1/Regular label/assistive)
 *   Esc로도 돌아간다. 들어올 때 살짝 떠오르며 나타난다
 */
function StatusList({
  kind,
  filter,
  onFilterChange,
  tasks,
  today,
  categories,
  onBack,
}: {
  kind: SummaryKind;
  filter: StatusListFilter;
  onFilterChange: (filter: StatusListFilter) => void;
  tasks: Task[];
  today: string;
  categories: Category[];
  onBack: () => void;
}) {
  const menu = SUMMARY_MENUS.find((m) => m.kind === kind)!;
  // 미시작 일정은 날짜를 정한 일정만 센다 (인박스 일정에는 상태가 없다) → 필터를 두지 않는다
  const filterable = kind !== "notStarted";
  const shown = filterable ? filter : "all";
  const items = sortSummaryTasks(summaryTasks(tasks, today, kind), kind).filter((task) =>
    shown === "all" ? true : shown === "inbox" ? !task.date : !!task.date,
  );
  const { cycleStatus, toggleStar } = useTaskStore();
  const caption = (task: Task): ReactNode => {
    const parts: string[] = [];
    if (task.date) {
      const d = dateParts(task.date);
      parts.push(task.date === today ? "오늘" : `${d.month}월 ${d.date}일 (${d.weekday})`);
      if (task.startTime) parts.push(formatTime(task.startTime));
    } else parts.push("인박스");
    const rest = parts.join(" · ");
    // 마감기한 임박: 설정의 기준 일수 안에 든 D-day라 빨간 글자로 먼저 보여 준다 (2026-12-10)
    if (kind === "dueSoon" && task.dueDate)
      return (
        <>
          <span className="text-status-negative">{dDayLabel(today, task.dueDate)}</span>
          {` · ${rest}`}
        </>
      );
    return rest;
  };

  // 목록 스크롤: 인박스 목록과 같은 위 빛·페이드 세기 (스크롤 바는 ScrollBar가 스스로 잰다)
  const listRef = useRef<HTMLUListElement>(null);
  const [scroll, setScroll] = useState({ glow: 0, fade: 0 });
  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).paddingTop) || 0;
    setScroll({
      glow: glowLevel(el.scrollTop, pad, GNB_GLOW_OPACITY.length - 1),
      fade: fadeAmount(el.scrollTop, pad),
    });
  }, []);
  useEffect(() => {
    measure();
  }, [measure, items.length, kind, shown]);

  return (
    <div
      className="flex min-h-0 flex-1 animate-panel-enter flex-col gap-xs"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) onBack();
      }}
    >
      {/* 컨트롤·인박스 전환 탭과 제목 사이를 나누는 선 (2026-12-14) */}
      <Divider opacity={28} />
      <header className="flex items-center gap-xs px-sm">
        <IconButton variant="tertiary" ariaLabel="뒤로" icon="arrows-left" onClick={onBack} autoFocus />
        <h3 className="flex min-w-0 flex-1 items-center gap-2xs typo-body-1-bold text-label-normal">
          <span className="truncate">{menu.label}</span>
          {/* 중요 일정: 별을 누른 일정만 모은 곳이라는 표시 (행의 별은 뺀다) */}
          {kind === "starred" && <Icon name="star-fill" size={16} className="text-denotives-yellow" />}
        </h3>
        <Number>{items.length}</Number>
      </header>
      {filterable && (
        // 위 컨트롤·인박스 전환(Segmented Control)과 헷갈리지 않게 Tab Menu를 쓴다 (2026-12-14, 2026-12-15 라이브러리 Tab Menu Small).
        // 밑줄이 아래 Divider에 닿는다. 아래에 패널의 Divider가 이미 있어 Tab Menu 자체의 선은 끈다
        <div className="-mb-xs flex px-md">
          <TabMenu
            ariaLabel="일정 구분"
            size="small"
            divider={false}
            value={filter}
            onChange={onFilterChange}
            items={STATUS_LIST_FILTERS.map(({ value, label }) => ({ value, label }))}
          />
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col">
        {/* 스크롤 빛: 목록을 올리면 Divider 위 왼쪽 아래에 은은한 흰 빛 (인박스 목록과 같은 효과) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full -z-10 h-[var(--size-gnb-scroll-glow-area-h)] overflow-clip">
          <span
            className={cn(
              "absolute h-[var(--size-today-header-glow-h)] w-[var(--size-today-header-glow-w)] rounded-full bg-fill-disable blur-[var(--blur-today-header-glow)]",
              "transition-opacity duration-[var(--duration-scrollbar)] ease-out motion-reduce:transition-none",
              GNB_GLOW_OPACITY[scroll.glow],
            )}
            style={{ left: "var(--space-today-header-glow-left)", top: "var(--space-today-header-glow-top)" }}
          />
        </div>
        <Divider opacity={28} className="relative z-20" />
        {items.length === 0 ? (
          <EmptyView
            className="py-3xl"
            variant="empty"
            icon={false}
            title={STATUS_LIST_FILTERS.find((f) => f.value === shown)?.empty ?? menu.empty}
          />
        ) : (
          <div className="relative min-h-0 flex-1">
            {/* 위 페이드: 첫 일정이 Divider에 닿는 순간부터 올라간 만큼 진해진다 (인박스 목록과 같은 값) */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3xl bg-[image:var(--gnb-fade-top-shadow),var(--gnb-fade-top-gradient)] [mask-image:var(--gnb-fade-top-mask)]"
              style={{ opacity: scroll.fade }}
            />
            <ul
              ref={listRef}
              onScroll={measure}
              aria-label={menu.label}
              className="flex h-full flex-col overflow-y-auto px-xs pt-xs pb-5xl [scrollbar-width:none]"
            >
              {items.map((task) => (
                <li key={task.id}>
                  <StatusListRow
                    task={task}
                    caption={caption(task)}
                    showFavorite={kind !== "starred"}
                    color={(() => {
                      const c = categories.find((x) => x.id === task.categoryId);
                      return c && `var(--${c.color})`;
                    })()}
                    onStatusClick={() => cycleStatus(task.id)}
                    onFavoriteToggle={() => toggleStar(task.id)}
                  />
                </li>
              ))}
            </ul>
            {/* 아래 페이드: 맨 아래까지 내리면 마지막 일정이 가려지지 않게 목록 아래 여백(pb-5xl)과 같은 높이 */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-5xl">
              <div className="absolute inset-0 backdrop-blur-[var(--blur-gnb-fade)] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
              <div className="absolute inset-0 bg-[image:var(--gnb-fade-gradient)]" />
            </div>
            <ScrollBar target={listRef} />
          </div>
        )}
      </div>
    </div>
  );
}

/** 현황 목록의 한 행: Today Row + Task Item(Today). 누르면 Task Detail(GNB 오른쪽), 우클릭 Task Menu */
function StatusListRow({
  task,
  caption,
  showFavorite,
  color,
  onStatusClick,
  onFavoriteToggle,
}: {
  task: Task;
  caption: ReactNode;
  showFavorite: boolean;
  color?: string;
  onStatusClick: () => void;
  onFavoriteToggle: () => void;
}) {
  // 우클릭·더보기 메뉴에 "이동"(그 일정이 있는 인박스·투두리스트로)이 더 보인다
  const pointer = useTaskPointer(task.id, { menuSource: "status-list" });
  const active = useTaskActive(task.id);
  return (
    <div {...pointer} className="cursor-pointer">
      <TodayRow>
        <TaskItem
          type="today"
          interaction={active ? "focused" : "default"}
          status={task.status}
          title={task.title}
          caption={caption}
          favorite={task.isStarred}
          showFavorite={showFavorite}
          color={color}
          onStatusClick={onStatusClick}
          onFavoriteChange={onFavoriteToggle}
        />
      </TodayRow>
    </div>
  );
}

function FilterGroup({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-xs px-2xs" aria-label={title}>
      {/* Title: 왼쪽 space/xs, 위아래 space/2xs. 오른쪽 버튼(action)이 있으면 오른쪽 space/sm, 없으면 space/md */}
      <div className={cn("flex items-center justify-between py-2xs pl-xs", action ? "pr-sm" : "pr-md")}>
        <h3 className="typo-label-2-bold text-label-normal">{title}</h3>
        {action}
      </div>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

function FilterRow({
  label,
  checked,
  count,
  color,
  onToggle,
}: {
  label: string;
  checked: boolean;
  count: number;
  color?: string;
  onToggle: () => void;
}) {
  return (
    // 줄 어디를 눌러도 바뀐다. 체크박스를 눌러도 이 줄로 올라와 한 번만 바뀐다
    <ListCell
      label={label}
      verticalAlign="center"
      className="cursor-pointer"
      onClick={onToggle}
      leadingContent={<Checkbox ariaLabel={label} state={checked ? "checked" : "unchecked"} color={color} />}
      trailingContent={
        <Number className="ml-lg">
          {count}
        </Number>
      }
    />
  );
}
