import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "storybook/preview-api";
import { TextField } from "./TextField";

/**
 * TextField Variant=Wrap (2026-12-04): 여러 줄 입력. Size=40px와 같은 배경·테두리. Task Detail의 메모
 * TextField Variant=Underline (Figma 21:47547): 밑줄만. 줄바꿈되어 늘고 세 줄 넘으면 안에서 스크롤. 더블클릭 제목/설명 고치기
 * (TextField의 다른 variant 스토리는 "TextField"에 있다)
 */
const meta = {
  title: "TextField (Wrap)",
  component: TextField,
  argTypes: {
    variant: { name: "Variant", options: ["wrap", "underline"], control: { type: "radio", labels: { wrap: "Wrap", underline: "Underline" } } },
    size: { name: "Size", options: ["40px", "32px"], control: { type: "radio", labels: { "40px": "40px", "32px": "32px" } } },
    maxLines: { name: "최대 줄 수 (Underline)", control: { type: "number", min: 1, max: 6 } },
    rows: { name: "Rows", control: { type: "number", min: 2, max: 10 } },
    placeholder: { name: "Placeholder", control: "text" },
  },
  args: { variant: "wrap", size: "40px", rows: 4, placeholder: "메모" },
  render: function Render(args) {
    const [value, setValue] = useState(args.variant === "underline" ? "서비스 홈 화면 시안 정리/홈 시안 2종 정리" : "");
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
export const Underline: Story = {
  name: "Variant=Underline, Size=32px, Active=True",
  args: { variant: "underline", size: "32px", maxLines: 3, placeholder: "제목/설명" },
};
