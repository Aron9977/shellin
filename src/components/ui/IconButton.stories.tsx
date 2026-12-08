import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { IconButton } from "./IconButton";

/**
 * Figma: Icon Button (7:13410). Home에서 쓰는 Variant. Icon은 등록된 아이콘 이름
 * Disable=True: 설정 화면 GNB의 Drawer(Assistive, 아이콘 label/disable, 누를 수 없음)
 */
const meta = {
  title: "Icon Button",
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
    disabled: { name: "Disable", control: "boolean" },
    iconClassName: { table: { disable: true } },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: { variant: "assistive", icon: "drawer", ariaLabel: "아이콘 버튼", disabled: false },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Disable=True면 GNB Drawer처럼 아이콘을 label/disable로 */
export const Default: Story = {
  name: "Default",
  render: (args) => (
    <IconButton
      {...args}
      className={args.disabled ? "cursor-not-allowed" : undefined}
      iconClassName={args.disabled ? "text-label-disable" : undefined}
    />
  ),
};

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
        <IconButton variant="assistive" icon="drawer" ariaLabel="패널 접기" disabled className="cursor-not-allowed" iconClassName="text-label-disable" />
      </VariantCell>
    </VariantGrid>
  ),
};
