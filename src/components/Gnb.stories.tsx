import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { SAMPLE_TASKS } from "@/data/sample";
import { createInboxTask } from "@/lib/tasks";
import { Gnb } from "./Gnb";

/** Figma: GNB (Variant=Inbox). 아이콘 메뉴 + 인박스 패널. 컨트롤 탭은 6단계에서 만든다. */
const inbox = SAMPLE_TASKS.filter((t) => !t.date);

const meta = {
  title: "GNB",
  component: Gnb,
  argTypes: {
    inbox: { table: { disable: true } },
    onAddTask: { table: { disable: true } },
    scrolled: {
      name: "Scrolled",
      options: [undefined, false, true],
      control: {
        type: "radio",
        labels: { undefined: "자동 (목록 스크롤)", false: "False", true: "True" },
      },
    },
    className: { table: { disable: true } },
    focusedId: {
      name: "강조할 인박스 일정",
      options: [undefined, ...inbox.map((t) => t.id)],
      control: {
        type: "select",
        labels: Object.fromEntries([["undefined", "없음"], ...inbox.map((t) => [t.id, t.title])]),
      },
    },
  },
  args: { inbox, focusedId: inbox[0]?.id },
  // Task Input에 입력하고 Enter → 인박스 맨 위에 추가된다 ("제목/설명" 형식이면 나눈다)
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
        <Gnb {...args} onAddTask={(draft) => updateArgs({ inbox: [createInboxTask(draft), ...args.inbox] })} />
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
export const Empty: Story = { name: "인박스 비어 있음", args: { inbox: [], focusedId: undefined } };
