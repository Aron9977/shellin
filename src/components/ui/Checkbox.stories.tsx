import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Checkbox } from "./Checkbox";

/**
 * Checkbox: Checkbox Item의 리소스 (이전 이름 Check Box). 완료·미완료만 있는 체크박스 (Status Toggle에서 In Progress만 뺐다)
 * Size · State(Unchecked, Checked) · Disable. Tight는 글자가 있는 Checkbox Item에서 정한다
 */
/** Checked 채움 색: 카테고리 색 8개 (Status Toggle과 같다) */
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
  title: "Components/Checkbox Item/Resource/Checkbox",
  component: Checkbox,
  argTypes: {
    size: { name: "Size", options: ["small", "medium"], control: { type: "radio", labels: { small: "Small", medium: "Medium" } } },
    state: {
      name: "State",
      options: ["unchecked", "checked"],
      control: { type: "radio", labels: { unchecked: "Unchecked", checked: "Checked" } },
    },
    disable: { name: "Disable", control: "boolean" },
    color: {
      name: "Color (Checked 채움, 시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: { size: "small", state: "unchecked", disable: false, color: "var(--primary-normal)", ariaLabel: "체크" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 누를 때마다 State가 Unchecked ↔ Checked로 바뀐다 */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Checkbox {...args} onClick={() => updateArgs({ state: args.state === "checked" ? "unchecked" : "checked" })} />;
  },
};

const STATES = [
  ["unchecked", "Unchecked"],
  ["checked", "Checked"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {(["small", "medium"] as const).flatMap((size) => {
        const prefix = `Size=${size === "small" ? "Small" : "Medium"}`;
        return [
          ...STATES.map(([state, name]) => (
            <VariantCell key={prefix + state} label={`${prefix}, State=${name}`}>
              <Checkbox size={size} state={state} ariaLabel={name} />
            </VariantCell>
          )),
          <VariantCell key={prefix + "disable"} label={`${prefix}, State=Checked, Disable=True`}>
            <Checkbox size={size} state="checked" disable ariaLabel="Disable" />
          </VariantCell>,
        ];
      })}
      {Object.entries(COLORS).map(([name, color]) => (
        <VariantCell key={name} label={`Size=Small, State=Checked, Color=${name}`}>
          <Checkbox size="small" state="checked" color={color} ariaLabel={name} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
