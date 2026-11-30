import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878)
 * Home에서 쓰는 Variant=Truncate, Size=32px, Error=False, Disable=False만.
 * Input(값 있음)·Active(포커스)는 실제 입력 상태가 정한다. Active 스토리는 열리면 입력에 포커스한다.
 */
type Args = React.ComponentProps<typeof TextField>;

const meta = {
  title: "TextField",
  component: TextField,
  argTypes: {
    variant: { name: "Variant", options: ["truncate"], control: { type: "radio", labels: { truncate: "Truncate" } } },
    size: { name: "Size", options: ["32px"], control: { type: "radio", labels: { "32px": "32px" } } },
    placeholder: { name: "Placeholder", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    label: { name: "label (스크린리더)" },
  },
  args: {
    variant: "truncate",
    size: "32px",
    placeholder: "일정을 검색하세요",
    leadingIcon: "search",
    label: "일정 검색",
  },
  render: (args) => (
    <div className="w-today">
      <TextField {...args} />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

const focusInput: Story["play"] = async ({ canvasElement }) => {
  canvasElement.querySelector("input")?.focus();
};

/** Input=False, Active=False (Home 모습) */
export const Truncate: Story = { name: "Variant=Truncate, Size=32px" };
/** 값이 있고 포커스 없음 */
export const InputTrue: Story = { name: "Input=True, Active=False", args: { defaultValue: "회의 자료" } };
/** 비어 있고 포커스 — 배경 fill/alternative, 테두리 line/strong × 74% */
export const ActiveTrue: Story = { name: "Input=False, Active=True", play: focusInput };
/** 값이 있고 포커스 — 배경 fill/alternative, 테두리 line/strong */
export const InputActive: Story = {
  name: "Input=True, Active=True",
  args: { defaultValue: "회의 자료" },
  play: focusInput,
};
