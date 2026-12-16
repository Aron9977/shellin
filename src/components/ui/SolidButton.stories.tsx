import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { SolidButton } from "./SolidButton";

/* eslint-disable @next/next/no-img-element -- Figma Icon/Color/Google은 여러 색 그림이라 <img>로 넘긴다 */
/**
 * Figma: Solid Button (7:14245). 쓰는 조합만: Variant=Assistive, Size=Small (Home) / Variant=Tertiary, Size=Large (로그인)
 * / Variant=Tertiary·Secondary, Size=Large, Flush (Alert의 버튼. 모서리 없음, 글자 Label 2/Bold), Negative = 빨간 글자
 */
const meta = {
  title: "Components/Solid Button",
  component: SolidButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["assistive", "tertiary", "secondary", "primary"],
      control: { type: "radio", labels: { assistive: "Assistive", tertiary: "Tertiary", secondary: "Secondary", primary: "Primary" } },
    },
    size: {
      name: "Size",
      options: ["small", "medium", "large"],
      control: { type: "radio", labels: { small: "Small", medium: "Medium", large: "Large" } },
    },
    disable: { name: "Disable", control: "boolean" },
    negative: { name: "Negative", control: "boolean" },
    flush: { name: "Flush (판에 붙여 쓰기, 코드 전용)", control: "boolean" },
    children: { name: "Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingIcon: { name: "Trailing Icon", options: [undefined, ...iconNames], control: { type: "select" } },
  },
  args: { variant: "assistive", size: "small", disable: false, negative: false, flush: false, children: "오늘" },
} satisfies Meta<typeof SolidButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      <VariantCell label="Variant=Assistive, Size=Small, Disable=False">
        <SolidButton variant="assistive" size="small">
          오늘
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Assistive, Size=Small, Disable=True">
        <SolidButton variant="assistive" size="small" disable>
          오늘
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Tertiary, Size=Large, Disable=False">
        <SolidButton variant="tertiary" size="large">
          Google로 계속하기
        </SolidButton>
      </VariantCell>
      {/* 로그인 페이지 (Figma Login 402:101902): Icon/Color/Google, 너비 290 */}
      <VariantCell label="Variant=Tertiary, Size=Large, Leading Icon=Icon/Color/Google (로그인)">
        <SolidButton
          variant="tertiary"
          size="large"
          leadingIcon={<img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />}
          className="w-[var(--login-action-w)]"
        >
          Google로 계속하기
        </SolidButton>
      </VariantCell>
      {/* Alert의 버튼 (Figma Alert 360:80945 안의 Solid Button): 판에 붙어 모서리가 없고 글자 Label 2/Bold */}
      <VariantCell label="Variant=Tertiary, Size=Large, Flush (Alert Sub Action)">
        <SolidButton variant="tertiary" size="large" flush>
          취소
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Tertiary, Size=Large, Flush, Negative=True (Alert Single Action)">
        <SolidButton variant="tertiary" size="large" flush negative>
          삭제
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Secondary, Size=Large, Flush (Alert Main Action)">
        <SolidButton variant="secondary" size="large" flush>
          확인
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Secondary, Size=Large, Flush, Negative=True (Alert Main Action)">
        <SolidButton variant="secondary" size="large" flush negative>
          삭제
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Secondary, Size=Large, Disable=False">
        <SolidButton variant="secondary" size="large">
          확인
        </SolidButton>
      </VariantCell>
      {/* Primary (2026-12-14): 판 아래 버튼 줄의 주 동작. Task Detail 저장·추가 */}
      <VariantCell label="Variant=Primary, Size=Small, Disable=False (Task Detail 저장)">
        <SolidButton variant="primary" size="small">
          저장
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Primary, Size=Small, Disable=True">
        <SolidButton variant="primary" size="small" disable>
          저장
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Primary, Size=Medium, Disable=False (온보딩 시작 카드)">
        <SolidButton variant="primary" size="medium">
          시작하기
        </SolidButton>
      </VariantCell>
      <VariantCell label="Variant=Primary, Size=Large, Disable=False">
        <SolidButton variant="primary" size="large">
          저장
        </SolidButton>
      </VariantCell>
    </VariantGrid>
  ),
};
