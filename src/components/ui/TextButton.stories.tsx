import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { TextButton } from "./TextButton";

/** Figma: Text Button (7:16087). Home에서 쓰는 Variant=Tertiary, Assistive (Disable=False)만. */
type Args = React.ComponentProps<typeof TextButton>;

const meta = {
  title: "Text Button",
  component: TextButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["tertiary", "assistive"],
      control: { type: "radio", labels: { tertiary: "Tertiary", assistive: "Assistive" } },
    },
    children: { name: "Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingIcon: { name: "Trailing Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    iconClassName: { table: { disable: true } },
  },
  // Home 카테고리 헤더: Plus_Fill, 아이콘 투명도 52%
  args: { variant: "tertiary", children: "업무", trailingIcon: "plus-fill", iconClassName: "opacity-[var(--opacity-52)]" },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {/* Home 카테고리 헤더: Plus_Fill, 아이콘 투명도 52% */}
      <VariantCell label="Variant=Tertiary, Disable=False">
        <TextButton variant="tertiary" trailingIcon="plus-fill" iconClassName="opacity-[var(--opacity-52)]">
          업무
        </TextButton>
      </VariantCell>
      {/* GNB 컨트롤 카테고리 필터의 "카테고리 추가" */}
      <VariantCell label="Variant=Assistive, Disable=False">
        <TextButton variant="assistive" leadingIcon="plus">
          카테고리 추가
        </TextButton>
      </VariantCell>
    </VariantGrid>
  ),
};
