import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TimeCell } from "./TimeCell";

/** Figma: Time Cell (16:33253). State = Default | Highlighted | Guide, Weekend */
const meta = {
  title: "Time Cell",
  component: TimeCell,
  argTypes: {
    interactive: { name: "Interaction", control: "boolean" },
    edges: {
      name: "테두리 (보기용)",
      options: ["all", "end", "none"],
      control: { type: "radio", labels: { all: "네 변", end: "오른쪽·아래 (시간표)", none: "없음 (종일)" } },
    },
    state: {
      name: "State",
      options: ["default", "highlighted", "guide"],
      control: { type: "radio", labels: { default: "Default", highlighted: "Highlighted", guide: "Guide" } },
    },
    weekend: { name: "Weekend", control: "boolean" },
    size: {
      name: "행 (보기용)",
      options: ["hour", "all-day"],
      control: { type: "radio", labels: { hour: "1시간", "all-day": "종일" } },
    },
    className: { table: { disable: true } },
  },
  args: { state: "default", weekend: false, size: "hour" },
  render: (args) => (
    <div className="flex w-[calc(var(--layout-timetable-width)/7*2)]">
      <TimeCell {...args} />
      <TimeCell {...args} />
    </div>
  ),
} satisfies Meta<typeof TimeCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const STATES = [
  ["default", "Default"],
  ["highlighted", "Highlighted"],
  ["guide", "Guide"],
] as const;

/** 줄: State, 칸: Weekend */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {STATES.flatMap(([state, name]) =>
        [false, true].map((weekend) => (
          <VariantCell key={state + weekend} label={`State=${name}, Weekend=${weekend ? "True" : "False"}`}>
            <div className="flex w-[calc(var(--layout-timetable-width)/7*2)]">
              <TimeCell state={state} weekend={weekend} size="hour" />
              <TimeCell state={state} weekend={weekend} size="hour" />
            </div>
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
