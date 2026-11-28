import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import atomicCss from "@/styles/tokens/atomic.css?raw";
import semanticCss from "@/styles/tokens/semantic.css?raw";
import { AtomicColors, SemanticColors } from "./Foundations";

/**
 * Foundations / Color
 * tokens/semantic.css와 tokens/atomic.css를 그대로 읽어 그린다.
 * Semantic은 Dark와 Light를 나란히 보여준다. 툴바 Theme와 관계없이 두 모드가 함께 보인다.
 */
const meta = {
  title: "Foundations/Color",
  parameters: { controls: { disable: true }, actions: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Semantic: Story = {
  name: "Semantic Color",
  render: () => <SemanticColors css={semanticCss} />,
};

export const Atomic: Story = {
  name: "Atomic Color",
  render: () => <AtomicColors css={atomicCss} />,
};
