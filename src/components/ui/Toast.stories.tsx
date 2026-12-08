import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Toast, ToastAction } from "./Toast";

/** Figma: Toast (359:80756). Variant=Toast × Line = Single | Multi */
const meta = {
  title: "Components/Toast",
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

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      <VariantCell label="Variant=Toast, Line=Single">
        <Toast variant="toast" line="single">
          Toast Message
        </Toast>
      </VariantCell>
      <VariantCell label="Variant=Toast, Line=Multi">
        <Toast variant="toast" line="multi">
          {"Toast Message\nToast Message"}
        </Toast>
      </VariantCell>
      {/* Trailing Content (Figma에 아직 없음, 코드 먼저 2026-12-06): 일정 삭제 뒤 "취소"로 되돌리기 */}
      <VariantCell label="Variant=Toast, Line=Single, Trailing Content=True">
        <Toast variant="toast" line="single" trailingContent={<ToastAction onClick={() => {}}>취소</ToastAction>}>
          일정을 삭제했어요.
        </Toast>
      </VariantCell>
    </VariantGrid>
  ),
};
