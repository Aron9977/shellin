import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CalendarDay } from "./CalendarDay";

/** Figma: Calendar Day (21:43373). State = Default | Selected | Disable | Focus (오늘) */
const meta = {
  title: "Calendar Day",
  component: CalendarDay,
  argTypes: {
    state: {
      name: "State",
      options: ["default", "selected", "disable", "focus"],
      control: { type: "radio", labels: { default: "Default", selected: "Selected", disable: "Disable", focus: "Focus" } },
    },
    day: { name: "Date", control: { type: "number", min: 1, max: 31 } },
  },
  args: { state: "default", day: 22 },
  render: (args) => (
    <div className="flex w-control-md justify-center py-2xs">
      <CalendarDay {...args} />
    </div>
  ),
} satisfies Meta<typeof CalendarDay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const STATES = [
  ["default", "Default", 22],
  ["selected", "Selected", 22],
  ["focus", "Focus", 22],
  ["disable", "Disable", 28],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {STATES.map(([state, name, day]) => (
        <VariantCell key={state} label={`State=${name}`}>
          <div className="flex w-control-md justify-center py-2xs">
            <CalendarDay state={state} day={day} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
