import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다 (섞으면 다시 그릴 때 오류)
import { useArgs, useRef, useState } from "storybook/preview-api";
import { weekStartOf } from "@/lib/schedule";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { ALL_STATUSES, allCategories, createInboxTask, type CategoryFilter, type StatusFilter } from "@/lib/tasks";
import { DragHarness } from "../../.storybook/DragHarness";
import type { Task } from "@/data/sample";
import { SETTINGS_SECTIONS } from "@/app/settings/sections";
import { Gnb, type GnbTab } from "./Gnb";
import { Divider } from "./ui/Divider";
import { ListCell } from "./ui/ListCell";
import { ResizeHandle } from "./ui/ResizeHandle";

/**
 * Figma: GNB (Variant=Inbox). 아이콘 메뉴(GNB Menu) + 인박스 패널. 컨트롤 탭은 6단계에서 만든다.
 * 스토리에서도 앱과 같게 동작한다:
 *   - Task Input에 적고 Enter → 인박스 맨 위에 추가 ("제목/설명"은 나눈다, 입력창 별을 켜면 중요 표시)
 *   - 새 일정은 0.6초 강조 후 흐려진다 (연달아 추가해도 일정마다 따로)
 *   - 일정의 별 → 중요 표시 켜고 끄기, 검색창 옆 별 → 중요 일정만 보기
 *   - 목록을 내리면 위 페이드, 스크롤하는 동안 스크롤 바
 *   - 컨트롤 탭: 미니 캘린더 선택, 현황 숫자, 상태·카테고리 필터 체크 (Tab 키로 탭 전환)
 *   - 헤더 오른쪽 Drawer 버튼으로 패널 접기, 캘린더 메뉴나 Tab 키로 다시 열기
 *   - 인박스 행을 끌어 순서 바꾸기: 놓을 자리는 회색 칸(Inbox Row Empty), 다른 행은 미끄러져 비켜 준다
 *     (끄는 동안 손에는 Task Item Inbox Pressed. 4px 움직여야 시작해 별은 그대로 눌린다)
 *   - 인박스 탭일 때 오른쪽 끝(Resize Handle)을 끌어 너비 넓히기, 더블클릭하면 기본 너비 (Default 스토리).
 *     손잡이는 GNB가 아니라 홈(src/app/Home.tsx)이 패널 사이 간격에 놓는 것이라, 스토리에서도 GNB 옆에 따로 놓았다
 *   - Status List 컨트롤: 컨트롤 탭의 현황 메뉴(중요 일정 · 마감기한 임박 일정 · 미시작 일정)를 눌렀을 때 나오는 목록 페이지를
 *     바로 열어 본다 (고르면 컨트롤 탭으로 바뀐다). 스토리 안에서 현황 메뉴를 누르거나 뒤로가기를 눌러도 컨트롤이 따라 바뀐다
 * 설정 화면의 GNB (All Variants 설정 칸): activeMenu="setting", drawerDisable(Drawer Disable=True),
 *   enterTab="control", controlPanel = Divider → 설정 항목 메뉴 (SettingsShell의 SettingsMenu와 같은 모양, 계정 선택)
 */
const inbox = SAMPLE_TASKS.filter((t) => !t.date);
/** empty: 스토리에서 인박스를 비워 빈 상태를 보는 스위치 (GNB의 prop이 아니라 inbox를 빈 배열로 넘긴다) */
type Args = ComponentProps<typeof Gnb> & { empty?: boolean };
/** 선택 모드 컨트롤의 "선택 모드 아님" 값 (mapping이 null로 바꾼다) */
const SELECT_OFF = "off";
const FOCUS_DURATION = 600;

const meta = {
  title: "Compositions/GNB",
  component: Gnb,
  argTypes: {
    inbox: { table: { disable: true } },
    empty: { name: "Empty (인박스에 일정 없음)", control: "boolean" },
    onAddTask: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
    control: { table: { disable: true } },
    defaultTab: {
      name: "Variant",
      options: ["inbox", "control"],
      control: { type: "radio", labels: { inbox: "Inbox", control: "Control" } },
    },
    statusList: {
      name: "Status List (현황 목록 페이지)",
      options: ["none", "starred", "dueSoon", "notStarted"],
      mapping: { none: null },
      control: {
        type: "select",
        labels: { none: "False (현황 메뉴)", starred: "중요 일정", dueSoon: "마감기한 임박 일정", notStarted: "미시작 일정" },
      },
    },
    onStatusListChange: { table: { disable: true } },
    statusListFilter: {
      name: "┗ Filter (현황 목록 필터)",
      options: ["all", "inbox", "today"],
      control: { type: "radio", labels: { all: "전체", inbox: "인박스", today: "투데이" } },
      if: { arg: "statusList", neq: "none" },
    },
    onStatusListFilterChange: { table: { disable: true } },
    defaultCollapsed: { name: "Variant=GNB (접힘)", control: "boolean" },
    collapsed: {
      name: "Collapsed (바깥에서 정하는 접힘)",
      options: [undefined, false, true],
      control: { type: "radio", labels: { undefined: "없음 (GNB가 스스로)", false: "False", true: "True" } },
    },
    onCollapsedChange: { table: { disable: true } },
    overlay: { name: "Overlay (718 미만 화면: 펼치면 Dimmer 위에 뜸)", control: "boolean" },
    selection: {
      name: "Selection (인박스 선택 모드)",
      options: [SELECT_OFF, "none", "some", "all"],
      mapping: { [SELECT_OFF]: null, none: [], some: inbox.slice(0, 3).map((t) => t.id), all: inbox.map((t) => t.id) },
      control: { type: "radio", labels: { [SELECT_OFF]: "False", none: "True, 0개 선택", some: "True, 3개 선택", all: "True, 전체 선택" } },
    },
    onSelectionChange: { table: { disable: true } },
    onDeleteSelection: { table: { disable: true } },
    revealId: {
      name: "Reveal (찾아갈 인박스 일정)",
      options: [undefined, ...inbox.map((t) => t.id)],
      control: { type: "select", labels: { undefined: "없음", ...Object.fromEntries(inbox.map((t) => [t.id, t.title])) } },
    },
    onHelp: { table: { disable: true } },
    activeMenu: {
      name: "Active 메뉴",
      options: ["calendar", "view", "search", "setting"],
      control: { type: "radio", labels: { calendar: "Calendar (홈)", view: "View", search: "Search (일정 검색)", setting: "Setting (설정 화면)" } },
    },
    drawerDisable: { name: "Drawer Disable", control: "boolean" },
    controlPanel: { table: { disable: true } },
    // 화면에 들어오면 바꿀 탭 (설정 화면은 Control). 바꾸면 그 탭으로 너비가 부드럽게 옮겨 간다
    enterTab: {
      name: "Enter Tab",
      options: [undefined, "inbox", "control"],
      control: { type: "radio", labels: { undefined: "없음", inbox: "Inbox", control: "Control" } },
    },
    onMenuSelect: { table: { disable: true } },
    onPanelChange: { table: { disable: true } },
    scrolled: {
      name: "Scrolled",
      options: [undefined, false, true],
      control: {
        type: "radio",
        labels: { undefined: "자동 (목록 스크롤)", false: "False", true: "True" },
      },
    },
    className: { table: { disable: true } },
    focusedIds: {
      name: "강조할 인박스 일정",
      options: inbox.map((t) => t.id),
      control: {
        type: "check",
        labels: Object.fromEntries(inbox.map((t) => [t.id, t.title])),
      },
    },
  },
  // statusList: 컨트롤의 선택값("none"은 mapping이 null로 바꾼다)
  args: { inbox, activeMenu: "calendar", drawerDisable: false, statusList: "none" as never, statusListFilter: "all", overlay: false, selection: SELECT_OFF as never, empty: false, focusedIds: inbox[0] ? [inbox[0].id] : [] },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
  name: "Default",
  // Task Input에 입력하고 Enter → 인박스 맨 위에 추가된다 ("제목/설명" 형식이면 나눈다)
  render: function Render(args) {
    const [{ inbox: sample, focusedIds = [], empty }, updateArgs] = useArgs<typeof args>();
    // Empty: 인박스를 비워 빈 상태를 본다. 일정을 적으면 그 일정부터 다시 채워진다
    const current = empty ? [] : sample;
    const [selectedDate, setSelectedDate] = useState(TODAY);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
    const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => allCategories(CATEGORIES));
    // 드래그로 순서를 바꾸면 인박스 목록(args)을 고친다
    const setInbox = (next: Task[] | ((prev: Task[]) => Task[])) =>
      updateArgs({ inbox: typeof next === "function" ? next(current) : next });
    // 너비 손잡이: 홈과 같게 인박스 탭일 때만 켠다. 너비는 이 틀의 --layout-gnb-width만 바꾼다 (기본 너비가 최소)
    const rowRef = useRef<HTMLDivElement | null>(null);
    const resize = useRef<{ start: number; min: number } | null>(null);
    const [panel, setPanel] = useState<GnbTab | "collapsed">(args.defaultCollapsed ? "collapsed" : (args.defaultTab ?? "inbox"));
    const [resizing, setResizing] = useState(false);
    const defaultTab = args.statusList ? "control" : args.defaultTab;
    const { empty: _empty, ...gnbArgs } = args;
    void _empty;
    const measure = () => ({
      start: rowRef.current?.querySelector("aside")?.getBoundingClientRect().width ?? 0,
      min: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--layout-gnb-min-width")) || 0,
    });
    const setWidth = (px: number, min: number) => rowRef.current?.style.setProperty("--layout-gnb-width", `${Math.round(Math.max(min, px))}px`);
    return (
      <DragHarness setTasks={setInbox} todayDate={selectedDate}>
      <div ref={rowRef} className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] gap-panel-gap">
        <Gnb
          {...gnbArgs}
          inbox={current}
          // Status List를 고르면 컨트롤 탭을 연다
          defaultTab={defaultTab}
          onStatusListChange={(next) => updateArgs({ statusList: (next ?? "none") as never })}
          onStatusListFilterChange={(next) => updateArgs({ statusListFilter: next })}
          onPanelChange={setPanel}
          // 선택 모드: 스토리 안에서 고르면 컨트롤도 따라 바뀌지는 않는다(값은 네 가지 예시). 취소·삭제는 선택 모드를 끈다
          onSelectionChange={(next) => next === null && updateArgs({ selection: SELECT_OFF as never })}
          onDeleteSelection={() => updateArgs({ selection: SELECT_OFF as never })}
          onCollapsedChange={(next) => args.collapsed !== undefined && updateArgs({ collapsed: next })}
          // 너비를 끄는 동안은 GNB 너비 애니메이션을 끈다 (손을 바로 따라오게, 홈과 같다)
          className={resizing ? "!transition-none" : undefined}
          onAddTask={(draft) => {
            const task = createInboxTask(draft);
            updateArgs({ inbox: [task, ...current], empty: false, focusedIds: [...focusedIds, task.id] });
            // 앱(page.tsx)의 FOCUS_DURATION과 같게 0.6초 뒤 강조를 끈다
            setTimeout(() => updateArgs({ focusedIds: [] }), FOCUS_DURATION);
          }}
          key={`${defaultTab}-${args.defaultCollapsed}-${args.enterTab}`}
          control={{
            today: TODAY,
            selectedDate,
            onSelectDate: setSelectedDate,
            // 회색 배경(타임블록 기간): 스토리에서는 선택한 날짜가 든 주를 따라간다
            timelineStart: weekStartOf(selectedDate),
            timelineDays: 7,
            tasks: SAMPLE_TASKS,
            categories: CATEGORIES,
            statusFilter,
            onStatusFilterChange: setStatusFilter,
            categoryFilter,
            onCategoryFilterChange: setCategoryFilter,
          }}
          onToggleStar={(id) =>
            updateArgs({ inbox: current.map((t) => (t.id === id ? { ...t, isStarred: !t.isStarred } : t)) })
          }
        />
        <ResizeHandle
          ariaLabel="인박스 너비"
          disable={panel !== "inbox"}
          onResizeStart={() => {
            resize.current = measure();
            setResizing(true);
          }}
          onResize={(dx) => resize.current && setWidth(resize.current.start + dx, resize.current.min)}
          onResizeEnd={() => {
            resize.current = null;
            setResizing(false);
          }}
          onStep={(dx) => {
            const r = measure();
            setWidth(r.start + dx, r.min);
          }}
          onReset={() => rowRef.current?.style.removeProperty("--layout-gnb-width")}
        />
      </div>
      </DragHarness>
    );
  },
};

/** 컨트롤 탭 내용 (All Variants는 고정 값) */
const STATIC_CONTROL = {
  today: TODAY,
  selectedDate: TODAY,
  onSelectDate: () => {},
  timelineStart: weekStartOf(TODAY),
  timelineDays: 7,
  tasks: SAMPLE_TASKS,
  categories: CATEGORIES,
  statusFilter: ALL_STATUSES,
  onStatusFilterChange: () => {},
  categoryFilter: allCategories(CATEGORIES),
  onCategoryFilterChange: () => {},
};

/** 설정 화면 컨트롤 탭 내용: SettingsShell.tsx의 SettingsMenu 모양 (계정 선택, 움직임 없이) */
const SETTINGS_PANEL = (
  <div className="flex min-h-0 flex-1 flex-col gap-md overflow-y-auto pb-xl [scrollbar-width:none]">
    <Divider opacity={28} />
    <nav aria-label="설정 항목" className="flex flex-col gap-2xs px-xs">
      {SETTINGS_SECTIONS.map((s, i) => (
        <div key={s.id} className={i === 0 ? "rounded-md bg-fill-alternative" : "rounded-md"}>
          <ListCell
            label={s.label}
            verticalAlign="center"
            labelClassName={i === 0 ? "typo-label-1-medium text-label-strong" : "typo-label-1-medium text-label-normal"}
          />
        </div>
      ))}
    </nav>
  </div>
);

const CELLS = [
  { label: "Variant=Inbox, Scrolled=False", props: { scrolled: false } },
  { label: "Variant=Inbox, Scrolled=True", props: { scrolled: true } },
  { label: "Variant=Inbox, Empty (일정 없음)", props: { inbox: [] } },
  { label: "Variant=Control, Scrolled=False", props: { defaultTab: "control" } },
  { label: "Variant=Control, Status List=중요 일정", props: { defaultTab: "control", statusList: "starred" } },
  { label: "Variant=Control, Status List=중요 일정, Filter=인박스", props: { defaultTab: "control", statusList: "starred", statusListFilter: "inbox" } },
  { label: "Variant=Control, Status List=중요 일정, Filter=투데이", props: { defaultTab: "control", statusList: "starred", statusListFilter: "today" } },
  { label: "Variant=Control, Status List=마감기한 임박 일정", props: { defaultTab: "control", statusList: "dueSoon" } },
  { label: "Variant=Control, Status List=미시작 일정", props: { defaultTab: "control", statusList: "notStarted" } },
  { label: "Variant=GNB (접힘), Scrolled=False", props: { defaultCollapsed: true } },
  { label: "Variant=Inbox, Selection=0개 선택", props: { selection: [] as string[] } },
  { label: "Variant=Inbox, Selection=3개 선택", props: { selection: inbox.slice(0, 3).map((t) => t.id) } },
  { label: "Variant=Inbox, Selection=전체 선택", props: { selection: inbox.map((t) => t.id) } },
  { label: "Overlay=True, Collapsed=True (718 미만 화면의 기본)", props: { overlay: true, collapsed: true } },
  { label: "Overlay=True, Collapsed=False (펼침: Dimmer 위에 뜸)", props: { overlay: true, collapsed: false } },
  {
    label: "Variant=Control, 설정 화면 (Active=Setting, Drawer Disable=True)",
    props: { activeMenu: "setting", drawerDisable: true, enterTab: "control", controlPanel: SETTINGS_PANEL },
  },
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {CELLS.map(({ label, props }) => (
        <VariantCell key={label} label={label}>
          <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
            <Gnb onAddTask={() => {}} onToggleStar={() => {}} control={STATIC_CONTROL} {...props} inbox={"inbox" in props ? [...props.inbox] : inbox} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
