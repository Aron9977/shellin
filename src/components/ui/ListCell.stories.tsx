import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Checkbox, type CheckboxState } from "./Checkbox";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { ListCell } from "./ListCell";

/**
 * Figma: List Cell (7:20369)
 * Home에서 쓰는 Vertical Padding=4px, Vertical Align=Top, Fill Width=True,
 * Text Ellipsis=False, Selected=False, Disable=False 하나만.
 * Leading/Trailing 콘텐츠는 Figma의 Instance Swap 자리라 보기용 컨트롤로 둔다.
 */
type Args = React.ComponentProps<typeof ListCell> & {
  leading: "none" | CheckboxState;
  trailing: "none" | "star";
};

const meta = {
  title: "List Cell",
  component: ListCell,
  argTypes: {
    label: { name: "Label", control: "text" },
    caption: { name: "Caption", control: "text" },
    leading: {
      name: "Leading Content",
      options: ["none", "unchecked", "checked", "in-progress"],
      control: {
        type: "select",
        labels: {
          none: "없음",
          unchecked: "Check box (Unchecked)",
          checked: "Check box (Checked)",
          "in-progress": "Check box (In Progress)",
        },
      },
    },
    trailing: {
      name: "Trailing Content",
      options: ["none", "star"],
      control: { type: "select", labels: { none: "없음", star: "Icon Button (Star)" } },
    },
    interactive: { name: "Interaction", control: "boolean" },
    leadingContent: { table: { disable: true } },
    trailingContent: { table: { disable: true } },
    labelClassName: { table: { disable: true } },
  },
  args: {
    label: "서비스 홈 화면 시안 정리",
    caption: "09:30–11:00 · 홈 시안 2종 정리",
    leading: "unchecked",
    trailing: "none",
    interactive: true,
  },
  render: ({ leading, trailing, ...args }) => (
    <div className="w-today">
      <ListCell
        {...args}
        leadingContent={leading === "none" ? undefined : <Checkbox label="상태" state={leading} />}
        trailingContent={
          trailing === "star" ? (
            <IconButton variant="assistive" label="중요" icon={<Icon name="star" className="text-denotives-yellow" />} />
          ) : undefined
        }
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Vertical Padding=4px, Vertical Align=Top" };
