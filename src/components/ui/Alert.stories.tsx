import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { Alert } from "./Alert";

/**
 * Figma: Alert (360:80945). Variant × Negative × Vertical = 6개 조합
 * Modal(코드 전용): 설정 화면의 확인 창처럼 뒤를 overlay/dimmer로 덮고 가운데 띄운다. 카드 모양은 같아 Default 컨트롤로만 본다
 */
const meta = {
  title: "Components/Alert",
  component: Alert,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["single-action", "double-action"],
      control: { type: "radio", labels: { "single-action": "Single Action", "double-action": "Double Action" } },
    },
    negative: { name: "Negative", control: "boolean" },
    vertical: { name: "Vertical", control: "boolean" },
    title: { name: "Title", control: "text" },
    description: { name: "Description", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    subAction: { name: "Sub Action", control: "text" },
    mainAction: { name: "Main Action", control: "text" },
    modal: { name: "Modal (뒤를 덮고 가운데)", control: "boolean" },
    onClose: { table: { disable: true } },
    onSubAction: { table: { disable: true } },
    onMainAction: { table: { disable: true } },
  },
  args: {
    variant: "single-action",
    negative: false,
    vertical: false,
    modal: false,
    title: "Title",
    description: "Here’s an alert description that uses Auto Layout!",
    subAction: "Text",
    mainAction: "Text",
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const ROWS = [
  { label: "Variant=Single Action, Vertical=False", variant: "single-action", vertical: false },
  { label: "Variant=Double Action, Vertical=False", variant: "double-action", vertical: false },
  { label: "Variant=Double Action, Vertical=True", variant: "double-action", vertical: true },
] as const;

/** 줄: Variant × Vertical, 칸: Negative (Figma 6개 조합) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {ROWS.flatMap(({ label, variant, vertical }) =>
        [false, true].map((negative) => (
          <VariantCell key={label + negative} label={`${label}, Negative=${negative ? "True" : "False"}`}>
            <Alert
              variant={variant}
              vertical={vertical}
              negative={negative}
              title="Title"
              description="Here’s an alert description that uses Auto Layout!"
              subAction="Text"
              mainAction="Text"
            />
          </VariantCell>
        )),
      )}
    </VariantGrid>
  ),
};
