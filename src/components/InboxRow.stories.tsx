import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { InboxRow } from "./InboxRow";
import { TaskItem } from "./TaskItem";

/** Figma: Inbox Row (58:98630). Variant = Default | Focused | Empty | Drop Target */
type Args = React.ComponentProps<typeof InboxRow> & { title: string };

const meta = {
  title: "Inbox Row",
  component: InboxRow,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "focused", "empty", "drop-target"],
      control: {
        type: "radio",
        labels: { default: "Default", focused: "Focused", empty: "Empty", "drop-target": "Drop Target" },
      },
    },
    title: { name: "Task Item name", control: "text" },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { variant: "default", title: "DS 2차 기획안 제출" },
  render: ({ title, ...args }) => (
    <div className="w-today">
      <InboxRow {...args}>
        <TaskItem type="inbox" title={title} />
      </InboxRow>
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const VARIANTS = [
  ["default", "Default"],
  ["focused", "Focused"],
  ["empty", "Empty"],
  ["drop-target", "Drop Target"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {VARIANTS.map(([variant, name]) => (
        <VariantCell key={variant} label={`Variant=${name}`}>
          <div className="w-today">
            <InboxRow variant={variant}>
              <TaskItem type="inbox" title="DS 2차 기획안 제출" />
            </InboxRow>
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
