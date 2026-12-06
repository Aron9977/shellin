import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "storybook/preview-api";
import { SolidButton } from "./SolidButton";
import { Toast, ToastAction } from "./Toast";

/** Figma: Toast (359:80756). Variant=Toast × Line = Single | Multi */
const meta = {
  title: "Toast",
  component: Toast,
  argTypes: {
    variant: { name: "Variant", options: ["toast"], control: { type: "radio", labels: { toast: "Toast" } } },
    line: { name: "Line", options: ["single", "multi"], control: { type: "radio", labels: { single: "Single", multi: "Multi" } } },
    children: { name: "Text", control: "text" },
    trailingContent: { table: { disable: true } },
  },
  args: { variant: "toast", line: "single", children: "Toast Message" },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = { name: "Variant=Toast, Line=Single" };
export const Multi: Story = { name: "Variant=Toast, Line=Multi", args: { line: "multi", children: "Toast Message\nToast Message" } };
/** Trailing Content (Figma에 아직 없음, 코드 먼저 2026-12-06): 일정 삭제 뒤 "취소"로 되돌리기 */
export const TrailingContent: Story = {
  name: "Trailing Content: 일정 삭제 취소",
  args: { children: "일정을 삭제했어요.", trailingContent: <ToastAction onClick={() => {}}>취소</ToastAction> },
};

/** 설정 화면의 "저장됨" 알림. 버튼을 누르면 화면 아래에 2초 동안 보인다 (Storybook에서만 보여준다) */
export const Saved: Story = {
  name: "설정: 저장됨",
  args: { children: "저장됨" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex flex-col items-center gap-md">
        <SolidButton
          onClick={() => {
            setOpen(true);
            window.setTimeout(() => setOpen(false), 2000);
          }}
        >
          저장
        </SolidButton>
        {open && <Toast {...args} />}
      </div>
    );
  },
};
