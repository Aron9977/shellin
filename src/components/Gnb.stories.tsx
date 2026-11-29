import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SAMPLE_TASKS } from "@/data/sample";
import { Gnb } from "./Gnb";

/** Figma: GNB (Variant=Inbox). 아이콘 메뉴 + 인박스 패널. 컨트롤 탭은 6단계에서 만든다. */
const inbox = SAMPLE_TASKS.filter((t) => !t.date);

const meta = {
  title: "GNB",
  component: Gnb,
  argTypes: {
    inbox: { table: { disable: true } },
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
  render: (args) => (
    <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
      <Gnb {...args} />
    </div>
  ),
} satisfies Meta<typeof Gnb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inbox: Story = { name: "Variant=Inbox" };
export const Empty: Story = { name: "인박스 비어 있음", args: { inbox: [], focusedId: undefined } };
