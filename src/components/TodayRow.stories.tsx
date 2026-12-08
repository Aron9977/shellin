import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { NEXT_STATUS } from "@/lib/tasks";
import type { TaskStatus } from "@/types/task";
import { TaskItem } from "./TaskItem";
import { TodayRow } from "./TodayRow";

/** Figma: Today Row (42:79644). Variant = Default | Empty | Drop Target (Drop Target은 이전 Focused. Figma는 아직 Focused → 코드 먼저, 2026-12-08) */
type Args = React.ComponentProps<typeof TodayRow> & { title: string };

const meta = {
  title: "Components/Today Row",
  component: TodayRow,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "empty", "drop-target"],
      control: { type: "radio", labels: { default: "Default", empty: "Empty", "drop-target": "Drop Target" } },
    },
    title: { name: "Task Item name", control: "text" },
    children: { table: { disable: true } },
  },
  args: { variant: "default", title: "팀 주간 디자인 리뷰 준비" },
  render: ({ title, ...args }) => (
    <div className="w-today">
      <TodayRow {...args}>
        <TaskItem type="today" title={title} />
      </TodayRow>
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 안에 품은 Task Item은 앱처럼 동작한다: 호버하면 배경, 체크박스를 누르면 상태가 바뀌고 별을 누르면 켜지고 꺼진다 */
export const Default: Story = {
  name: "Default",
  render: function Render({ title, ...args }) {
    const [status, setStatus] = useState<TaskStatus>("not_started");
    const [favorite, setFavorite] = useState(false);
    return (
      <div className="w-today">
        <TodayRow {...args}>
          <TaskItem
            type="today"
            title={title}
            status={status}
            favorite={favorite}
            onStatusClick={() => setStatus(NEXT_STATUS[status])}
            onFavoriteChange={setFavorite}
          />
        </TodayRow>
      </div>
    );
  },
};

const VARIANTS = [
  ["default", "Default"],
  ["empty", "Empty"],
  ["drop-target", "Drop Target"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {VARIANTS.map(([variant, name]) => (
        <VariantCell key={variant} label={`Variant=${name}`}>
          <div className="w-today">
            <TodayRow variant={variant}>
              <TaskItem type="today" title="팀 주간 디자인 리뷰 준비" />
            </TodayRow>
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
