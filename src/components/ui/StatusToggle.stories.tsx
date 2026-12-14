import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { StatusToggle } from "./StatusToggle";

/**
 * Figma: Status Toggle (7:25112, 이전 이름 Resource/Check box). Size · State · Tight · Disable
 * 완료 효과: Default에서 State 컨트롤을 Checked로 바꾸거나 체크박스를 눌러 Checked가 되는 순간 원이 퍼지며 사라진다 (Complete Effect로 끈다)
 */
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
  title: "Components/Status Toggle",
  component: StatusToggle,
  argTypes: {
    size: { name: "Size", options: ["small", "medium"], control: { type: "radio", labels: { small: "Small", medium: "Medium" } } },
    state: {
      name: "State",
      options: ["unchecked", "checked", "in-progress"],
      control: { type: "radio", labels: { unchecked: "Unchecked", checked: "Checked", "in-progress": "In Progress" } },
    },
    tight: { name: "Tight", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    readOnly: { name: "Read Only (누를 수 없는 표시)", control: "boolean" },
    completeEffect: { name: "Complete Effect (Checked로 바뀌는 순간 원이 퍼짐)", control: "boolean" },
    color: {
      name: "Color (Checked 채움, 시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: { size: "small", state: "unchecked", tight: true, disable: false, readOnly: false, completeEffect: true, color: "var(--primary-normal)", ariaLabel: "상태 바꾸기" },
} satisfies Meta<typeof StatusToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 누를 때마다 State가 Unchecked(미완료) → In Progress(진행중) → Checked(완료) → Unchecked로 바뀐다 (PRD 5장 체크박스 순서) */
const NEXT_STATE = { unchecked: "in-progress", "in-progress": "checked", checked: "unchecked" } as const;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    const state = args.state ?? "unchecked";
    return <StatusToggle {...args} onClick={() => updateArgs({ state: NEXT_STATE[state] })} />;
  },
};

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
                <StatusToggle size={size} tight={tight} state={state} ariaLabel={name} />
              </VariantCell>
            )),
            <VariantCell key={prefix + "disable"} label={`${prefix}, State=Checked, Disable=True`}>
              <StatusToggle size={size} tight={tight} state="checked" disable ariaLabel="Disable" />
            </VariantCell>,
          ];
        }),
      )}
      {/* Read Only: 누를 수 없는 표시 (Task Detail 상태 Select의 값·목록 왼쪽). 모양은 같고 인터랙션이 없다 */}
      {STATES.map(([state, name]) => (
        <VariantCell key={"readonly" + state} label={`Size=Small, Tight=True, State=${name}, Read Only=True`}>
          <StatusToggle readOnly state={state} ariaLabel={name} />
        </VariantCell>
      ))}
      {/* 카테고리 색 (GNB 카테고리 필터): Size=Small, Tight=True, State=Checked */}
      {Object.entries(COLORS).map(([name, color]) => (
        <VariantCell key={name} label={`Size=Small, Tight=True, State=Checked, Color=${name}`}>
          <StatusToggle size="small" tight state="checked" color={color} ariaLabel={name} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
