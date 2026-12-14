import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TabMenu, type TabMenuItem } from "./TabMenu";

/**
 * Tab Menu (Figma에 아직 없음 → 코드 먼저, 2026-12-14). 밑줄형 탭: GNB 컨트롤 탭 현황 목록 페이지의 전체 / 인박스 / 투데이.
 * Fill Width · Disable / 항목마다 Count(있을 때만). 탭을 누르거나 ← → 키로 옮기면 밑줄이 미끄러진다.
 */
const ITEMS: TabMenuItem[] = [
  { value: "all", label: "전체", count: 12 },
  { value: "inbox", label: "인박스", count: 5 },
  { value: "today", label: "투데이", count: 7 },
];
const ITEMS_NO_COUNT: TabMenuItem[] = ITEMS.map(({ value, label }) => ({ value, label }));
const VALUE_LABELS = { all: "전체", inbox: "인박스", today: "투데이" };

const meta = {
  title: "Components/Tab Menu",
  component: TabMenu,
  argTypes: {
    value: { name: "Value (선택된 항목)", options: ["all", "inbox", "today"], control: { type: "radio", labels: VALUE_LABELS } },
    items: { name: "Items (value · label · count)", control: "object" },
    fillWidth: { name: "Fill Width", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
    onChange: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { ariaLabel: "현황 목록 필터", value: "all", items: ITEMS, fillWidth: false, disable: false, onChange: () => {} },
} satisfies Meta<typeof TabMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    // Fill Width를 보려면 줄 너비가 있어야 한다: GNB 현황 목록 페이지의 패널 너비
    return (
      <div className="w-gnb-status-panel">
        <TabMenu {...args} onChange={(value) => updateArgs({ value })} />
      </div>
    );
  },
};

const tf = (v: boolean) => (v ? "True" : "False");

/** 줄: Fill Width · Disable · Count, 칸: 선택된 항목 */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {(
        [
          { fillWidth: false, disable: false, count: true },
          { fillWidth: false, disable: false, count: false },
          { fillWidth: true, disable: false, count: true },
          { fillWidth: true, disable: false, count: false },
          { fillWidth: false, disable: true, count: true },
        ] as const
      ).flatMap(({ fillWidth, disable, count }) =>
        ITEMS.map((selected) => (
          <VariantCell
            key={`${fillWidth}${disable}${count}${selected.value}`}
            label={`Fill Width=${tf(fillWidth)}, Disable=${tf(disable)}, Count=${tf(count)}, Selected=${VALUE_LABELS[selected.value as keyof typeof VALUE_LABELS]}`}
          >
            <div className="w-gnb-status-panel">
              <TabMenu
                ariaLabel="현황 목록 필터"
                value={selected.value}
                onChange={() => {}}
                items={count ? ITEMS : ITEMS_NO_COUNT}
                fillWidth={fillWidth}
                disable={disable}
              />
            </div>
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
