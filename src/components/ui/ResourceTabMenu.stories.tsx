import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceTabMenu, type TabMenuSize } from "./ResourceTabMenu";

/**
 * Resource/Tab Menu (Figma Components Library 33762:17775, 2026-12-15). Tab Menu 안의 탭 하나.
 * Active · Disabled · Leading Icon · Trailing Icon · Text. 글자 크기는 Tab Menu Size를 따른다.
 * Tab Menu 안에서는 밑줄을 Tab Menu가 그린다(미끄러짐). 여기서는 탭 혼자 밑줄을 그린다.
 */
const SIZE_LABELS: Record<TabMenuSize, string> = { small: "Small", medium: "Medium", large: "Large" };
const ICON_OPTIONS = ["none", "star-fill", "mini-arrow-down"] as const;
const ICON_LABELS = { none: "False", "star-fill": "star-fill", "mini-arrow-down": "mini-arrow-down" };

type Args = Omit<React.ComponentProps<typeof ResourceTabMenu>, "leadingIcon" | "trailingIcon"> & {
  leadingIcon: (typeof ICON_OPTIONS)[number];
  trailingIcon: (typeof ICON_OPTIONS)[number];
};

const meta = {
  title: "Components/Tab Menu/Resource/Tab Menu",
  // 아이콘 컨트롤에 "없음"이 있어 타입이 달라 맞춰 준다 (render에서 undefined로 바꾼다)
  component: ResourceTabMenu as unknown as React.ComponentType<Args>,
  argTypes: {
    label: { name: "Text", control: "text" },
    active: { name: "Active", control: "boolean" },
    disable: { name: "Disabled", control: "boolean" },
    size: { name: "Size (Tab Menu)", options: ["small", "medium", "large"], control: { type: "radio", labels: SIZE_LABELS } },
    leadingIcon: { name: "Leading Icon", options: ICON_OPTIONS, control: { type: "radio", labels: ICON_LABELS } },
    trailingIcon: { name: "Trailing Icon", options: ICON_OPTIONS, control: { type: "radio", labels: ICON_LABELS } },
    indicator: { name: "indicator (코드 전용)", control: "boolean" },
    fill: { table: { disable: true } },
  },
  args: { label: "텍스트", active: true, disable: false, size: "small", leadingIcon: "none", trailingIcon: "none", indicator: true },
  render: ({ leadingIcon, trailingIcon, ...args }) => (
    <div className="flex h-[var(--size-tab-menu-sm)]">
      <ResourceTabMenu
        {...args}
        leadingIcon={leadingIcon === "none" ? undefined : leadingIcon}
        trailingIcon={trailingIcon === "none" ? undefined : trailingIcon}
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const tf = (v: boolean) => (v ? "True" : "False");

/** 줄: 아이콘, 칸: Active × Disabled */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {(
        [
          { leading: false, trailing: false },
          { leading: true, trailing: false },
          { leading: false, trailing: true },
        ] as const
      ).flatMap(({ leading, trailing }) =>
        [
          [false, false],
          [false, true],
          [true, false],
          [true, true],
        ].map(([active, disable]) => (
          <VariantCell
            key={`${leading}${trailing}${active}${disable}`}
            label={`Active=${tf(active)}, Disabled=${tf(disable)}, Leading Icon=${tf(leading)}, Trailing Icon=${tf(trailing)}`}
          >
            <div className="flex h-[var(--size-tab-menu-sm)]">
              <ResourceTabMenu
                label="텍스트"
                active={active}
                disable={disable}
                leadingIcon={leading ? "star-fill" : undefined}
                trailingIcon={trailing ? "mini-arrow-down" : undefined}
              />
            </div>
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
