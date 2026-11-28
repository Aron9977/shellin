import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import typographyCss from "@/styles/tokens/typography.css?raw";
import { TypographyTokens } from "./Foundations";

/** Foundations / Typography — tokens/typography.css (Figma 텍스트 스타일 40개)를 그대로 읽어 그린다. */
const meta = {
  title: "Foundations/Typography",
  component: TypographyTokens,
  argTypes: {
    sample: { name: "예시 문장", control: "text" },
    css: { table: { disable: true } },
  },
  args: { css: typographyCss, sample: "쏟아내고 정리하기 Shellin 0123" },
  parameters: { actions: { disable: true } },
} satisfies Meta<typeof TypographyTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Typography: Story = { name: "Typography" };
