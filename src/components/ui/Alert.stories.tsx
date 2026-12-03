import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "storybook/preview-api";
import { iconNames } from "@/icons";
import { Alert } from "./Alert";
import { SolidButton } from "./SolidButton";

/** Figma: Alert (360:80945). Variant × Negative × Vertical = 6개 조합 */
const meta = {
  title: "Alert",
  component: Alert,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["single action", "double action"],
      control: { type: "radio", labels: { "single action": "Single Action", "double action": "Double Action" } },
    },
    negative: { name: "Negative", control: "boolean" },
    vertical: { name: "Vertical", control: "boolean" },
    title: { name: "Title", control: "text" },
    description: { name: "Description", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    subAction: { name: "Sub Action", control: "text" },
    mainAction: { name: "Main Action", control: "text" },
    modal: { table: { disable: true } },
    onClose: { table: { disable: true } },
    onSubAction: { table: { disable: true } },
    onMainAction: { table: { disable: true } },
  },
  args: {
    variant: "single action",
    negative: false,
    vertical: false,
    title: "Title",
    description: "Here’s an alert description that uses Auto Layout!",
    subAction: "Text",
    mainAction: "Text",
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = { name: "Variant=Single Action, Negative=False, Vertical=False" };
export const SingleNegative: Story = { name: "Variant=Single Action, Negative=True, Vertical=False", args: { negative: true } };
export const Double: Story = { name: "Variant=Double Action, Negative=False, Vertical=False", args: { variant: "double action" } };
export const DoubleNegative: Story = {
  name: "Variant=Double Action, Negative=True, Vertical=False",
  args: { variant: "double action", negative: true },
};
export const DoubleVertical: Story = {
  name: "Variant=Double Action, Negative=False, Vertical=True",
  args: { variant: "double action", vertical: true },
};
export const DoubleNegativeVertical: Story = {
  name: "Variant=Double Action, Negative=True, Vertical=True",
  args: { variant: "double action", negative: true, vertical: true },
};

/** 설정 화면에서 쓰는 모습: 버튼을 누르면 화면을 덮는 창으로 뜬다. ESC·바깥 클릭·취소로 닫힌다 */
export const Modal: Story = {
  name: "설정: 카테고리 삭제 확인",
  args: {
    variant: "double action",
    negative: true,
    title: "카테고리를 삭제할까요?",
    description: "이 카테고리의 일정은 '기본'으로 옮겨집니다.",
    subAction: "취소",
    mainAction: "삭제",
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div>
        <SolidButton onClick={() => setOpen(true)}>삭제</SolidButton>
        {open && (
          <Alert
            {...args}
            modal
            onClose={() => setOpen(false)}
            onSubAction={() => setOpen(false)}
            onMainAction={() => setOpen(false)}
          />
        )}
      </div>
    );
  },
};
