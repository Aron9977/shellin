import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef } from "react";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ScrollBar, type ScrollBarSize } from "./ScrollBar";

/**
 * Figma: Scroll Bar (24:51608). Home에서 쓰는 Size=Small만.
 * Figma의 Percent·Position은 코드 props가 아니다. 상자를 직접 스크롤하면 막대 길이(보이는 높이/전체 높이)와
 * 위치를 ScrollBar가 계산하고, 스크롤하는 동안만 보인다 (CLAUDE.md 작업 규칙 "스크롤 바").
 */

/** 스크롤할 수 있는 상자: 높이 = 1시간 칸 4개, 내용 = 상자 높이 × pages */
function ScrollBox({ size, pages }: { size?: ScrollBarSize; pages: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const lines = Math.round(pages * 10);
  return (
    <div className="relative h-[calc(var(--layout-hour-height)*4)] w-today overflow-clip rounded-lg bg-background-elevated">
      <div ref={ref} tabIndex={0} className="h-full overflow-y-auto outline-none [scrollbar-width:none]">
        <div className="flex flex-col justify-between p-md" style={{ height: `calc(var(--layout-hour-height) * ${4 * pages})` }}>
          {Array.from({ length: lines }, (_, i) => (
            <span key={i} className="typo-label-1-regular text-label-alternative">
              {i + 1}번째 줄
            </span>
          ))}
        </div>
      </div>
      <ScrollBar size={size} target={ref} />
    </div>
  );
}

const meta = {
  title: "Components/Scroll Bar",
  component: ScrollBox,
  argTypes: {
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    pages: { name: "내용 높이(배)", control: { type: "range", min: 1, max: 6, step: 0.5 } },
  },
  args: { size: "small", pages: 2 },
} satisfies Meta<typeof ScrollBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {[1.5, 2, 4].map((pages) => (
        <VariantCell key={pages} label={`Size=Small, 내용 ${pages}배`}>
          <ScrollBox size="small" pages={pages} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
