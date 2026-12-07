import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceCheckbox } from "./ResourceCheckbox";

/** Figma: Resource/Check box (7:25112). Size · State · Tight · Disable */
const COLORS = {
  "primary/normal": "var(--primary-normal)",
  "denotives/violet": "var(--denotives-violet)",
  "denotives/skyblue": "var(--denotives-skyblue)",
  "denotives/yellow": "var(--denotives-yellow)",
  "status/negative": "var(--status-negative)",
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
    </VariantGrid>
  ),
};
