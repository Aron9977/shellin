import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useState } from "storybook/preview-api";
import { ResizeHandle } from "./ResizeHandle";

/**
 * Resize Handle (2026-12-04, Figma에 아직 없음). 패널 사이 간격에서 끌어 왼쪽 패널 너비를 바꾼다.
 * 호버하거나 끄는 동안 세로선이 보인다. 더블클릭하면 처음 너비, ←→ 키로 16씩
 */
const meta = {
  title: "Components/Resize Handle",
  component: ResizeHandle,
  argTypes: {
    disable: { name: "Disable", control: "boolean" },
    ariaLabel: { table: { disable: true } },
  },
  args: { ariaLabel: "패널 너비", disable: false },
  render: function Render(args) {
    const [width, setWidth] = useState(240);
    const [start, setStart] = useState(240);
    return (
      <div className="flex h-[var(--size-menu-max-h)] gap-panel-gap">
        <div className="shrink-0 rounded-2xl bg-background-elevated p-md typo-label-1-regular text-label-alternative" style={{ width }}>
          {width}px
        </div>
        <ResizeHandle
          {...args}
          onResizeStart={() => setStart(width)}
          onResize={(dx) => setWidth(Math.max(160, start + dx))}
          onStep={(dx) => setWidth((w) => Math.max(160, w + dx))}
          onReset={() => setWidth(240)}
        />
        <div className="min-w-0 flex-1 rounded-2xl bg-background-elevated" />
      </div>
    );
  },
} satisfies Meta<typeof ResizeHandle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[false, true].map((disable) => (
        <VariantCell key={String(disable)} label={`Disable=${disable ? "True" : "False"}`}>
          <div className="flex h-[calc(var(--size-control-xl)*3)] w-[var(--size-task-detail-w)] gap-panel-gap">
            <div className="w-[var(--size-menu-min-w)] shrink-0 rounded-2xl bg-background-elevated" />
            <ResizeHandle ariaLabel="패널 너비" disable={disable} onResize={() => {}} />
            <div className="min-w-0 flex-1 rounded-2xl bg-background-elevated" />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
