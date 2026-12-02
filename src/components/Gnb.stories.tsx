import type { Meta, StoryObj } from "@storybook/nextjs-vite";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다 (섞으면 다시 그릴 때 오류)
import { useArgs, useState } from "storybook/preview-api";
import { weekStartOf } from "@/lib/schedule";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { ALL_STATUSES, allCategories, createInboxTask, type CategoryFilter, type StatusFilter } from "@/lib/tasks";
import { DragHarness } from "../../.storybook/DragHarness";
import type { Task } from "@/data/sample";
import { Gnb } from "./Gnb";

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
 */
const inbox = SAMPLE_TASKS.filter((t) => !t.date);
const FOCUS_DURATION = 600;

const meta = {
  title: "GNB",
  component: Gnb,
  argTypes: {
    inbox: { table: { disable: true } },
    onAddTask: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
    control: { table: { disable: true } },
    defaultTab: {
      name: "Variant",
      options: ["inbox", "control"],
      control: { type: "radio", labels: { inbox: "Inbox", control: "Control" } },
    },
    defaultCollapsed: { name: "Variant=GNB (접힘)", control: "boolean" },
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
  args: { inbox, focusedIds: inbox[0] ? [inbox[0].id] : [] },
  // Task Input에 입력하고 Enter → 인박스 맨 위에 추가된다 ("제목/설명" 형식이면 나눈다)
  render: function Render(args) {
    const [{ inbox: current, focusedIds = [] }, updateArgs] = useArgs<typeof args>();
    const [selectedDate, setSelectedDate] = useState(TODAY);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
    const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => allCategories(CATEGORIES));
    // 드래그로 순서를 바꾸면 인박스 목록(args)을 고친다
    const setInbox = (next: Task[] | ((prev: Task[]) => Task[])) =>
      updateArgs({ inbox: typeof next === "function" ? next(current) : next });
    return (
      <DragHarness setTasks={setInbox} todayDate={selectedDate}>
      <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
        <Gnb
          {...args}
          onAddTask={(draft) => {
            const task = createInboxTask(draft);
            updateArgs({ inbox: [task, ...current], focusedIds: [...focusedIds, task.id] });
            // 앱(page.tsx)의 FOCUS_DURATION과 같게 0.6초 뒤 강조를 끈다
            setTimeout(() => updateArgs({ focusedIds: [] }), FOCUS_DURATION);
          }}
          key={`${args.defaultTab}-${args.defaultCollapsed}`}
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
      </div>
      </DragHarness>
    );
  },
} satisfies Meta<typeof Gnb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inbox: Story = { name: "Variant=Inbox" };
/** 목록 아래에 더 있음: 스크롤 바 표시 */
export const ScrolledFalse: Story = { name: "Variant=Inbox, Scrolled=False", args: { scrolled: false } };
/** 맨 아래까지 내림: 스크롤 바 숨김 */
export const ScrolledTrue: Story = { name: "Variant=Inbox, Scrolled=True", args: { scrolled: true } };
export const Control: Story = { name: "Variant=Control, Scrolled=False", args: { defaultTab: "control" } };
/** 패널을 접은 상태: 아이콘 메뉴만 */
export const Collapsed: Story = { name: "Variant=GNB, Scrolled=False", args: { defaultCollapsed: true } };
export const Empty: Story = { name: "인박스 비어 있음", args: { inbox: [], focusedIds: [] } };
