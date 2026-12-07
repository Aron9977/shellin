import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { SolidButton } from "./SolidButton";

/* eslint-disable @next/next/no-img-element -- Figma Icon/Color/Google은 여러 색 그림이라 <img>로 넘긴다 */
/** Figma: Solid Button (7:14245). 쓰는 조합만: Variant=Assistive, Size=Small (Home) / Variant=Tertiary, Size=Large (로그인). */
const meta = {
  title: "Solid Button",
  component: SolidButton,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["assistive", "tertiary"],
      control: { type: "radio", labels: { assistive: "Assistive", tertiary: "Tertiary" } },
    },
    size: {
      name: "Size",
      options: ["small", "large"],
      control: { type: "radio", labels: { small: "Small", large: "Large" } },
    },
    disable: { name: "Disable", control: "boolean" },
    children: { name: "Text", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingIcon: { name: "Trailing Icon", options: [undefined, ...iconNames], control: { type: "select" } },
  },
  args: { variant: "assistive", size: "small", disable: false, children: "오늘" },
} satisfies Meta<typeof SolidButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Disable=False" };
export const Disabled: Story = { name: "Disable=True", args: { disable: true } };

export const TertiaryLarge: Story = {
  name: "Variant=Tertiary, Size=Large",
  args: { variant: "tertiary", size: "large", children: "Google로 계속하기" },
};

/** 로그인 페이지 (Figma Login 402:101902): Icon/Color/Google, 글자 Body 2/Bold, 너비 290 */
export const LoginGoogle: Story = {
  name: "로그인: Google로 계속하기",
  args: {
    variant: "tertiary",
    size: "large",
    leadingIcon: <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />,
    className: "w-[var(--login-action-w)]",
    children: <span className="typo-body-2-bold">Google로 계속하기</span>,
  },
};
