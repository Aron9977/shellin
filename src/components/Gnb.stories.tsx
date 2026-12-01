import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { SAMPLE_TASKS } from "@/data/sample";
import { createInboxTask } from "@/lib/tasks";
import { Gnb } from "./Gnb";

/**
 * Figma: GNB (Variant=Inbox). 아이콘 메뉴(GNB Menu) + 인박스 패널. 컨트롤 탭은 6단계에서 만든다.
 * 스토리에서도 앱과 같게 동작한다:
 *   - Task Input에 적고 Enter → 인박스 맨 위에 추가 ("제목/설명"은 나눈다, 입력창 별을 켜면 중요 표시)
 *   - 새 일정은 0.6초 강조 후 흐려진다 (연달아 추가해도 일정마다 따로)
 *   - 일정의 별 → 중요 표시 켜고 끄기, 검색창 옆 별 → 중요 일정만 보기
 *   - 목록을 내리면 위 페이드, 스크롤하는 동안 스크롤 바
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
    return (
      <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
        <Gnb
          {...args}
          onAddTask={(draft) => {
            const task = createInboxTask(draft);
            updateArgs({ inbox: [task, ...current], focusedIds: [...focusedIds, task.id] });
            // 앱(page.tsx)의 FOCUS_DURATION과 같게 0.6초 뒤 강조를 끈다
            setTimeout(() => updateArgs({ focusedIds: [] }), FOCUS_DURATION);
          }}
          onToggleStar={(id) =>
            updateArgs({ inbox: current.map((t) => (t.id === id ? { ...t, isStarred: !t.isStarred } : t)) })
          }
        />
      </div>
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
export const Empty: Story = { name: "인박스 비어 있음", args: { inbox: [], focusedIds: [] } };
