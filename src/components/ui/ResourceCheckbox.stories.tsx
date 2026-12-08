import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceCheckbox } from "./ResourceCheckbox";

/** Figma: Resource/Check box (7:25112). Size · State · Tight · Disable */
/** Checked 채움 색: 카테고리 색 8개 (src/lib/tasks.ts CATEGORY_COLORS 순서, GNB 카테고리 필터·Task Item) */
const COLORS = {
  "denotives/violet": "var(--denotives-violet)",
  "primary/normal": "var(--primary-normal)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "status/positive": "var(--status-positive)",
  "denotives/yellow": "var(--denotives-yellow)",
  "denotives/orange": "var(--denotives-orange)",
  "status/negative": "var(--status-negative)",
  "denotives/light brown": "var(--denotives-light-brown)",
};

const meta = {
  title: "Resource/Check box",
  component: ResourceCheckbox,
  argTypes: {
    size: { name: "Size", options: ["small", "medium"], control: { type: "radio", labels: { small: "Small", medium: "Medium" } } },
    state: {
      name: "State",
      options: ["unchecked", "checked", "in-progress"],
      control: { type: "radio", labels: { unchecked: "Unchecked", checked: "Checked", "in-progress": "In Progress" } },
    },
    tight: { name: "Tight", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    color: {
      name: "Color (Checked 채움, 시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
    label: { name: "label (스크린리더)" },
  },
  args: { size: "small", state: "unchecked", tight: true, disable: false, color: "var(--primary-normal)", label: "상태 바꾸기" },
} satisfies Meta<typeof ResourceCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const STATES = [
  ["unchecked", "Unchecked"],
  ["checked", "Checked"],
  ["in-progress", "In Progress"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {(["small", "medium"] as const).flatMap((size) =>
        [true, false].flatMap((tight) => {
          const prefix = `Size=${size === "small" ? "Small" : "Medium"}, Tight=${tight ? "True" : "False"}`;
          return [
            ...STATES.map(([state, name]) => (
              <VariantCell key={prefix + state} label={`${prefix}, State=${name}`}>
                <ResourceCheckbox size={size} tight={tight} state={state} label={name} />
              </VariantCell>
            )),
            <VariantCell key={prefix + "disable"} label={`${prefix}, State=Checked, Disable=True`}>
              <ResourceCheckbox size={size} tight={tight} state="checked" disable label="Disable" />
            </VariantCell>,
          ];
        }),
      )}
      {/* 카테고리 색 (GNB 카테고리 필터): Size=Small, Tight=True, State=Checked */}
      {Object.entries(COLORS).map(([name, color]) => (
        <VariantCell key={name} label={`Size=Small, Tight=True, State=Checked, Color=${name}`}>
          <ResourceCheckbox size="small" tight state="checked" color={color} label={name} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
