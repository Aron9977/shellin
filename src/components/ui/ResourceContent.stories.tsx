import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ResourceContent } from "./ResourceContent";

/**
 * Figma: Resource/Content (362:82263). Variant=Normal의 16개 조합
 * (Vertical Padding 12px·8px × Active × Caption × Disable).
 * Variant=Radio·Checkbox(32개)는 Figma에서 아직 빈 시안(10% 투명, 컨트롤 없음)이라 만들지 않았다.
 */
const meta = {
  title: "Resource/Content",
  component: ResourceContent,
  argTypes: {
    variant: { name: "Variant", options: ["normal"], control: { type: "radio", labels: { normal: "Normal" } } },
    verticalPadding: { name: "Vertical Padding", options: ["12px", "8px"], control: { type: "radio" } },
    active: { name: "Active", control: "boolean" },
    caption: { name: "Caption", control: "text" },
    disable: { name: "Disable", control: "boolean" },
    label: { name: "Label", control: "text" },
    focused: { table: { disable: true } },
  },
  args: { variant: "normal", verticalPadding: "12px", active: false, disable: false, label: "텍스트" },
  decorators: [
    (Story) => (
      <div className="w-[var(--size-menu-w)] px-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ResourceContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const P12: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=False, Caption=False, Disable=False", args: {"verticalPadding":"12px"} };
export const P12Disable: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=False, Caption=False, Disable=True", args: {"verticalPadding":"12px","disable":true} };
export const P12Caption: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=False, Caption=True, Disable=False", args: {"verticalPadding":"12px","caption":"설명"} };
export const P12CaptionDisable: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=False, Caption=True, Disable=True", args: {"verticalPadding":"12px","caption":"설명","disable":true} };
export const P12Active: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=True, Caption=False, Disable=False", args: {"verticalPadding":"12px","active":true} };
export const P12ActiveDisable: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=True, Caption=False, Disable=True", args: {"verticalPadding":"12px","active":true,"disable":true} };
export const P12ActiveCaption: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=True, Caption=True, Disable=False", args: {"verticalPadding":"12px","active":true,"caption":"설명"} };
export const P12ActiveCaptionDisable: Story = { name: "Variant=Normal, Vertical Padding=12px, Active=True, Caption=True, Disable=True", args: {"verticalPadding":"12px","active":true,"caption":"설명","disable":true} };
export const P8: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=False, Caption=False, Disable=False", args: {"verticalPadding":"8px"} };
export const P8Disable: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=False, Caption=False, Disable=True", args: {"verticalPadding":"8px","disable":true} };
export const P8Caption: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=False, Caption=True, Disable=False", args: {"verticalPadding":"8px","caption":"설명"} };
export const P8CaptionDisable: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=False, Caption=True, Disable=True", args: {"verticalPadding":"8px","caption":"설명","disable":true} };
export const P8Active: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=True, Caption=False, Disable=False", args: {"verticalPadding":"8px","active":true} };
export const P8ActiveDisable: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=True, Caption=False, Disable=True", args: {"verticalPadding":"8px","active":true,"disable":true} };
export const P8ActiveCaption: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=True, Caption=True, Disable=False", args: {"verticalPadding":"8px","active":true,"caption":"설명"} };
export const P8ActiveCaptionDisable: Story = { name: "Variant=Normal, Vertical Padding=8px, Active=True, Caption=True, Disable=True", args: {"verticalPadding":"8px","active":true,"caption":"설명","disable":true} };
