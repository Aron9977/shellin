import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceCheckbox, type ResourceCheckboxState } from "./ResourceCheckbox";
import { IconButton } from "./IconButton";
import { ListCell } from "./ListCell";
import { NumberBadge } from "./NumberBadge";

/**
 * Figma: List Cell (7:20369)
 * Home에서 쓰는 Vertical Padding=4px, Vertical Align=Top, Fill Width=True,
 * Text Ellipsis=False, Selected=False, Disable=False 하나만.
 * Leading/Trailing 콘텐츠는 Figma의 Instance Swap 자리라 보기용 컨트롤로 둔다.
 */
type Args = React.ComponentProps<typeof ListCell> & {
  leading: "none" | ResourceCheckboxState;
  trailing: "none" | "star" | "number";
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
      options: ["none", "star", "number"],
      control: { type: "select", labels: { none: "없음", star: "Icon Button (Star)", number: "Number Badge" } },
    },
    chevron: { name: "┗ Chevron", control: "boolean" },
    verticalAlign: {
      name: "Vertical Align",
      options: ["top", "center"],
      control: { type: "radio", labels: { top: "Top", center: "Center" } },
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
    chevron: false,
  },
  render: ({ leading, trailing, ...args }) => (
    <div className="w-today">
      <ListCell
        {...args}
        leadingContent={leading === "none" ? undefined : <ResourceCheckbox label="상태" state={leading} />}
        trailingContent={
          trailing === "star" ? (
            <IconButton variant="assistive" label="중요" icon="star-fill" iconClassName="text-denotives-yellow" />
          ) : trailing === "number" ? (
            <NumberBadge variant="tertiary" className="ml-lg">4</NumberBadge>
          ) : undefined
        }
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      <VariantCell label="Vertical Padding=4px, Vertical Align=Top">
        <div className="w-today">
          <ListCell
            label="서비스 홈 화면 시안 정리"
            caption="09:30–11:00 · 홈 시안 2종 정리"
            interactive
            leadingContent={<ResourceCheckbox label="상태" state="unchecked" />}
          />
        </div>
      </VariantCell>
      <VariantCell label="Vertical Align=Top, Trailing Content=Icon Button">
        <div className="w-today">
          <ListCell
            label="서비스 홈 화면 시안 정리"
            caption="09:30–11:00 · 홈 시안 2종 정리"
            interactive
            leadingContent={<ResourceCheckbox label="상태" state="in-progress" />}
            trailingContent={<IconButton variant="assistive" label="중요" icon="star-fill" iconClassName="text-denotives-yellow" />}
          />
        </div>
      </VariantCell>
      {/* GNB 컨트롤 현황 메뉴: 숫자 + 꺾쇠 */}
      <VariantCell label="Vertical Align=Center, ┗ Chevron=True">
        <div className="w-today">
          <ListCell
            label="중요 일정"
            verticalAlign="center"
            interactive
            chevron
            trailingContent={<NumberBadge variant="tertiary" className="ml-lg">4</NumberBadge>}
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
