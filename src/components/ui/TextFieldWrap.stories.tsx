import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "storybook/preview-api";
import { TextField } from "./TextField";

/**
 * TextField Variant=Wrap (2026-12-04): 여러 줄 입력. Size=40px와 같은 배경·테두리. Task Detail의 메모
 * (TextField의 다른 variant 스토리는 "TextField"에 있다)
 */
const meta = {
  title: "TextField (Wrap)",
  component: TextField,
  argTypes: {
    variant: { name: "Variant", options: ["wrap"], control: { type: "radio", labels: { wrap: "Wrap" } } },
    size: { name: "Size", options: ["40px"], control: { type: "radio", labels: { "40px": "40px" } } },
    rows: { name: "Rows", control: { type: "number", min: 2, max: 10 } },
    placeholder: { name: "Placeholder", control: "text" },
  },
  args: { variant: "wrap", size: "40px", rows: 4, placeholder: "메모" },
  render: function Render(args) {
    const [value, setValue] = useState("");
    return (
      <div className="w-[var(--size-task-detail-w)]">
        <TextField {...args} value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
    );
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wrap: Story = { name: "Variant=Wrap, Size=40px" };
