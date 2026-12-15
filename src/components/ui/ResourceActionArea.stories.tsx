import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CheckboxItem } from "./CheckboxItem";
import { IconButton } from "./IconButton";
import { ResourceActionArea } from "./ResourceActionArea";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Figma: Resource/Action Area (362:80801). Variant=Default. Menu의 리소스(Menu 아래 버튼 줄).
 * Leading Content(왼쪽 끝)·Trailing Content(오른쪽 끝)는 슬롯이다: 각각 끄거나, 버튼 말고 다른 것도 넣는다.
 * 둘 사이 간격은 남는 너비로 알아서 벌어진다. Figma 안 버튼은 Text Button·Solid Button(Primary). 코드에는 Solid Button Assistive만 있어 그걸 넣었다.
 */
const SLOT = {
  none: undefined,
  textButton: <TextButton>Text</TextButton>,
  solidButton: <SolidButton>Text</SolidButton>,
  twoButtons: (
    <div className="flex items-center gap-sm">
      <TextButton variant="assistive">취소</TextButton>
      <SolidButton>저장</SolidButton>
    </div>
  ),
  iconButton: <IconButton icon="plus" ariaLabel="추가" />,
  checkboxItem: <CheckboxItem size="small" label="다시 보지 않기" />,
};
const SLOT_LABELS = {
  none: "False",
  textButton: "Text Button",
  solidButton: "Solid Button",
  twoButtons: "Text Button + Solid Button",
  iconButton: "Icon Button",
  checkboxItem: "Checkbox Item",
};
const slotControl = (name: string) => ({
  name,
  options: Object.keys(SLOT),
  mapping: SLOT,
  control: { type: "select" as const, labels: SLOT_LABELS },
});

const meta = {
  title: "Components/Menu/Resource/Action Area",
  component: ResourceActionArea,
  argTypes: {
    variant: { name: "Variant", options: ["default", "panel"], control: { type: "radio", labels: { default: "Default", panel: "Panel" } } },
    leadingContent: slotControl("Leading Content (슬롯)"),
    trailingContent: slotControl("Trailing Content (슬롯)"),
    className: { table: { disable: true } },
  },
  args: {
    variant: "default",
    // 컨트롤의 선택값(SLOT의 키). mapping이 실제 내용으로 바꾼다
    leadingContent: "textButton",
    trailingContent: "solidButton",
  },
  render: (args) => (
    <div className="w-[var(--size-menu-w)]">
      <ResourceActionArea {...args} />
    </div>
  ),
} satisfies Meta<typeof ResourceActionArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const CELLS: { label: string; leading?: keyof typeof SLOT; trailing?: keyof typeof SLOT }[] = [
  { label: "Leading Content=Text Button, Trailing Content=Solid Button", leading: "textButton", trailing: "solidButton" },
  { label: "Leading Content=Text Button, Trailing Content=False", leading: "textButton" },
  { label: "Leading Content=False, Trailing Content=Solid Button", trailing: "solidButton" },
  { label: "Leading Content=Text Button, Trailing Content=Text Button + Solid Button (Task Detail)", leading: "textButton", trailing: "twoButtons" },
  { label: "Leading Content=Checkbox Item, Trailing Content=Icon Button (다른 내용)", leading: "checkboxItem", trailing: "iconButton" },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {CELLS.map(({ label, leading, trailing }) => (
        <VariantCell key={label} label={`Variant=Default, ${label}`}>
          <div className="w-[var(--size-menu-w)]">
            <ResourceActionArea variant="default" leadingContent={leading && SLOT[leading]} trailingContent={trailing && SLOT[trailing]} />
          </div>
        </VariantCell>
      ))}
      {/* Variant=Panel: GNB 인박스 선택 모드 (2026-12-15) */}
      <VariantCell label="Variant=Panel, Leading Content=Checkbox Item, Trailing Content=Text Button (GNB 인박스 선택)">
        <div className="w-[var(--size-menu-w)]">
          <ResourceActionArea
            variant="panel"
            leadingContent={SLOT.checkboxItem}
            trailingContent={
              <div className="flex items-center gap-md">
                <TextButton variant="assistive">취소</TextButton>
                <TextButton variant="assistive" negative>
                  삭제
                </TextButton>
              </div>
            }
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
