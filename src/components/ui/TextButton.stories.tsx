import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { TextButton } from "./TextButton";

/**
 * Figma: Text Button (7:16087). 쓰는 조합: Variant=Tertiary, Assistive.
 * Disable=True: 설정 > 계정 닉네임 "저장" (Assistive, 글자 label/disable, 누를 수 없음)
 */
type Args = React.ComponentProps<typeof TextButton>;

const meta = {
  title: "Components/Text Button",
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
    disable: { name: "Disable", control: "boolean" },
    negative: { name: "Negative", control: "boolean" },
    opacity: { name: "Opacity", options: [undefined, 74], control: { type: "radio", labels: { undefined: "100", 74: "74" } } },
    iconClassName: { table: { disable: true } },
  },
  // Home 카테고리 헤더: Plus_Fill, 아이콘 투명도 52%
  args: {
    variant: "tertiary",
    children: "업무",
    trailingIcon: "plus-fill",
    iconClassName: "opacity-[var(--opacity-52)]",
    disable: false,
    negative: false,
  },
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
      {/* 설정 > 카테고리의 "카테고리 추가". 아이콘 없이 쓰면 GNB 컨트롤 카테고리 필터의 "관리" */}
      <VariantCell label="Variant=Assistive, Disable=False">
        <TextButton variant="assistive" leadingIcon="plus">
          카테고리 추가
        </TextButton>
      </VariantCell>
      {/* 설정 > 계정 닉네임 "저장": 바뀐 값이 없거나 오류면 Disable */}
      <VariantCell label="Variant=Assistive, Disable=True">
        <TextButton variant="assistive" disable>
          저장
        </TextButton>
      </VariantCell>
      {/* 설정 > 계정 닉네임 "변경" */}
      <VariantCell label="Variant=Assistive, Opacity=74">
        <TextButton variant="assistive" opacity={74}>
          변경
        </TextButton>
      </VariantCell>
      {/* Task Detail "삭제" */}
      <VariantCell label="Variant=Assistive, Negative=True">
        <TextButton variant="assistive" negative>
          삭제
        </TextButton>
      </VariantCell>
    </VariantGrid>
  ),
};
