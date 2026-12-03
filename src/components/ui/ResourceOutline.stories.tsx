import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ResourceOutline } from "./ResourceOutline";

/** Figma: Resource/Outline (364:80764). Select 입력 상자의 테두리. 64×64 상자에 깔아 보여준다 */
const meta = {
  title: "Resource/Outline",
  component: ResourceOutline,
  argTypes: { focus: { name: "Focus", control: "boolean" } },
  args: { focus: false },
  decorators: [
    (Story) => (
      <div className="relative size-5xl rounded-lg bg-background-elevated">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ResourceOutline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Focus=False" };
export const Focus: Story = { name: "Focus=True", args: { focus: true } };
