import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { IconButton } from "./IconButton";

/**
 * Figma: Icon Button (7:13410). Home에서 쓰는 Variant. Icon은 등록된 아이콘 이름
 * Disable=True: 설정 화면 GNB의 Drawer(Assistive, 아이콘 label/disable, 누를 수 없음)
 * Opacity: Figma 인스턴스에서 버튼 투명도만 낮춘 곳 (61, 52, 28)
 */
const meta = {
  title: "Components/Icon Button",
  component: IconButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["floated", "primary", "secondary", "tertiary", "assistive"],
      control: {
        type: "radio",
        labels: { floated: "Floated", primary: "Primary", secondary: "Secondary", tertiary: "Tertiary", assistive: "Assistive" },
      },
    },
    icon: { name: "Icon", options: iconNames, control: { type: "select" } },
    disable: { name: "Disable", control: "boolean" },
    opacity: {
      name: "Opacity",
      options: [undefined, 74, 61, 52, 28],
      control: { type: "radio", labels: { undefined: "100", 74: "74", 61: "61", 52: "52", 28: "28" } },
    },
    iconClassName: { table: { disable: true } },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: { variant: "assistive", icon: "drawer", ariaLabel: "아이콘 버튼", disable: false },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const VARIANTS = [
  ["floated", "Floated", "arrow-up"],
  ["primary", "Primary", "calendar"],
  ["secondary", "Secondary", "arrows-left"],
  ["tertiary", "Tertiary", "calendar"],
  ["assistive", "Assistive", "drawer"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={6}>
      {VARIANTS.map(([variant, name, icon]) => (
        <VariantCell key={variant} label={`Variant=${name}, Disable=False`}>
          <IconButton variant={variant} icon={icon} ariaLabel={name} />
        </VariantCell>
      ))}
      {/* 설정 화면 GNB의 Drawer (패널 접기 막힘) */}
      <VariantCell label="Variant=Assistive, Disable=True">
        <IconButton variant="assistive" icon="drawer" ariaLabel="패널 접기" disable />
      </VariantCell>
      {/* Task Input Disable의 보내기 버튼: 색 버튼이라 전체를 opacity/43으로 */}
      <VariantCell label="Variant=Floated, Disable=True">
        <IconButton variant="floated" icon="arrow-up" ariaLabel="추가" disable />
      </VariantCell>
      {/* Guide Popover 닫기 (2026-12-15) */}
      <VariantCell label="Variant=Assistive, Opacity=74">
        <IconButton variant="assistive" icon="x" ariaLabel="닫기" opacity={74} />
      </VariantCell>
      {/* GNB 도움말 */}
      <VariantCell label="Variant=Tertiary, Opacity=52">
        <IconButton variant="tertiary" icon="question" ariaLabel="도움말" opacity={52} />
      </VariantCell>
      {/* GNB 패널 접기·카테고리 추가, Task Input +·시계 */}
      <VariantCell label="Variant=Assistive, Opacity=61">
        <IconButton variant="assistive" icon="plus" ariaLabel="더하기" opacity={61} />
      </VariantCell>
      {/* Task Item 더보기 (아이콘 색은 label/normal) */}
      <VariantCell label="Variant=Assistive, Opacity=28">
        <IconButton variant="assistive" icon="dot-horizontal" ariaLabel="더보기" iconClassName="text-label-normal" opacity={28} />
      </VariantCell>
    </VariantGrid>
  ),
};
