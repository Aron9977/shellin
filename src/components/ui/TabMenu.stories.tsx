import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection, VariantSections } from "@/stories/VariantGrid";
import { TabMenu, type TabMenuItem } from "./TabMenu";
import type { TabMenuSize } from "./ResourceTabMenu";

/**
 * Tab Menu (Figma Components Library 33762:17581, 2026-12-15 가져옴). 밑줄형 탭: GNB 컨트롤 탭 현황 목록 페이지의 전체 / 인박스 / 투데이.
 * Resize · Size · Horizontal Padding · Divider · Disable. 탭을 누르거나 ← → 키로 옮기면 밑줄이 미끄러진다.
 */
const ITEMS: TabMenuItem[] = [
  { value: "all", label: "전체" },
  { value: "inbox", label: "인박스" },
  { value: "today", label: "투데이" },
];
const VALUE_LABELS = { all: "전체", inbox: "인박스", today: "투데이" };
const SIZES: TabMenuSize[] = ["small", "medium", "large"];
const SIZE_LABELS: Record<TabMenuSize, string> = { small: "Small", medium: "Medium", large: "Large" };

const meta = {
  title: "Components/Tab Menu",
  component: TabMenu,
  argTypes: {
    value: { name: "Value (선택된 탭)", options: ["all", "inbox", "today"], control: { type: "radio", labels: VALUE_LABELS } },
    items: { name: "Items (value · label · leadingIcon · trailingIcon)", control: "object" },
    size: { name: "Size", options: SIZES, control: { type: "radio", labels: SIZE_LABELS } },
    resize: { name: "Resize", options: ["hug", "fill"], control: { type: "radio", labels: { hug: "Hug", fill: "Fill" } } },
    horizontalPadding: { name: "Horizontal Padding", control: "boolean" },
    divider: { name: "Divider", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
    onChange: { table: { disable: true } },
  },
  args: {
    ariaLabel: "일정 구분",
    value: "all",
    items: ITEMS,
    size: "small",
    resize: "hug",
    horizontalPadding: false,
    divider: true,
    disable: false,
    onChange: () => {},
  },
} satisfies Meta<typeof TabMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    // Fill·Divider를 보려면 줄 너비가 있어야 한다: Figma 시안 너비(335)에 가까운 GNB 현황 목록 패널 너비
    return (
      <div className="w-gnb-status-panel">
        <TabMenu {...args} onChange={(value) => updateArgs({ value })} />
      </div>
    );
  },
};

const tf = (v: boolean) => (v ? "True" : "False");

/** 묶음: Resize, 줄: Size, 칸: Horizontal Padding. 마지막 묶음은 Divider=False · Disable=True */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantSections>
      {(["hug", "fill"] as const).map((resize) => (
        <VariantSection key={resize} title={`Resize=${resize === "hug" ? "Hug" : "Fill"}`}>
          <VariantGrid columns={2}>
            {SIZES.flatMap((size) =>
              [false, true].map((horizontalPadding) => (
                <VariantCell
                  key={`${size}${horizontalPadding}`}
                  label={`Size=${SIZE_LABELS[size]}, Horizontal Padding=${tf(horizontalPadding)}`}
                >
                  <div className="w-gnb-status-panel">
                    <TabMenu
                      ariaLabel="일정 구분"
                      value="all"
                      onChange={() => {}}
                      items={ITEMS}
                      size={size}
                      resize={resize}
                      horizontalPadding={horizontalPadding}
                    />
                  </div>
                </VariantCell>
              )),
            )}
          </VariantGrid>
        </VariantSection>
      ))}
      <VariantSection title="Divider · Disable">
        <VariantGrid columns={2}>
          {(
            [
              { divider: false, disable: false },
              { divider: true, disable: true },
            ] as const
          ).map(({ divider, disable }) => (
            <VariantCell key={`${divider}${disable}`} label={`Size=Small, Divider=${tf(divider)}, Disable=${tf(disable)}`}>
              <div className="w-gnb-status-panel">
                <TabMenu
                  ariaLabel="일정 구분"
                  value="inbox"
                  onChange={() => {}}
                  items={ITEMS}
                  size="small"
                  divider={divider}
                  disable={disable}
                />
              </div>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
    </VariantSections>
  ),
};
