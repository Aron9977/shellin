import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import shadowCss from "@/styles/tokens/shadow.css?raw";
import { ShadowTokens } from "./Foundations";

/** Foundations / Shadow — tokens/shadow.css (Figma 효과 스타일 5개)를 그대로 읽어 그린다. */
const meta = {
  title: "Foundations/Shadow",
  component: ShadowTokens,
  argTypes: { css: { table: { disable: true } } },
  args: { css: shadowCss },
  parameters: { actions: { disable: true } },
} satisfies Meta<typeof ShadowTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shadow: Story = { name: "Shadow" };
