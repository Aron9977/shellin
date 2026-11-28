import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import scaleCss from "@/styles/tokens/scale.css?raw";
import { ScaleTokens } from "./Foundations";

/** Foundations / Scale — tokens/scale.css (space, radius, opacity)를 그대로 읽어 그린다. */
const meta = {
  title: "Foundations/Scale",
  parameters: { controls: { disable: true }, actions: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {
  name: "Scale",
  render: () => <ScaleTokens css={scaleCss} />,
};
