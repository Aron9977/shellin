import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { DayLabel } from "./DayLabel";

/**
 * Figma: Day Label (16:39440). State = Default | Active / 컴포넌트 속성: Today, Date, Day
 * Active(회색 박스) = 투데이가 보는 날짜, Today = 날짜 옆 "오늘" 글자(날짜와 같은 글자 스타일, label/alternative). 시간표에서는 누르면 투데이가 그 날짜로 옮겨 간다
 */
const meta = {
  title: "Components/Time Table/Resource/Day Label",
  component: DayLabel,
  argTypes: {
    state: {
      name: "State",
      options: ["default", "active"],
      control: { type: "radio", labels: { default: "Default", active: "Active" } },
    },
    today: { name: "Today", control: "boolean" },
    date: { name: "Date", control: "text" },
    day: { name: "Day", control: "text" },
    onClick: { table: { disable: true } },
  },
  args: { state: "default", today: false, date: "12", day: "화" },
} satisfies Meta<typeof DayLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 줄: State, 칸: Today */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {(["default", "active"] as const).flatMap((state) =>
        [false, true].map((today) => (
          <VariantCell key={state + today} label={`State=${state === "default" ? "Default" : "Active"}, Today=${today ? "True" : "False"}`}>
            <DayLabel state={state} today={today} date="12" day="화" />
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
