import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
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
} satisfies Meta<typeof ResourceContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  render: (args) => (
    <div className="w-[var(--size-menu-w)] px-lg">
      <ResourceContent {...args} />
    </div>
  ),
};

const bool = (v: boolean) => (v ? "True" : "False");

/** 줄: Vertical Padding × Caption, 칸: Active × Disable (16개) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {(["12px", "8px"] as const).flatMap((verticalPadding) =>
        [false, true].flatMap((caption) =>
          [false, true].flatMap((active) =>
            [false, true].map((disable) => (
              <VariantCell
                key={`${verticalPadding}${caption}${active}${disable}`}
                label={`Vertical Padding=${verticalPadding}, Caption=${bool(caption)}, Active=${bool(active)}, Disable=${bool(disable)}`}
              >
                <div className="w-[var(--size-menu-w)] px-lg">
                  <ResourceContent
                    variant="normal"
                    verticalPadding={verticalPadding}
                    caption={caption ? "설명" : undefined}
                    active={active}
                    disable={disable}
                    label="텍스트"
                  />
                </div>
              </VariantCell>
            )),
          ),
        ),
      )}
    </VariantGrid>
  ),
};
