import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, AnchorBoxCell, VariantGrid, floatingDocs } from "@/stories/VariantGrid";
import { Popover, pointAnchor } from "./Popover";

/**
 * Popover (2026-12-04, Figma에 아직 없음). 기준 위치 옆·아래에 떠 있는 판.
 * Task Detail·Task Menu·Period Picker·Color Picker가 이 위에 놓인다. 바깥 클릭·Esc → onClose
 * All Variants: 회색 상자가 기준(anchor)이다
 */
const meta = {
  title: "Components/Popover",
  component: Popover,
  argTypes: {
    placement: { name: "Placement", options: ["below", "side"], control: { type: "radio", labels: { below: "Below", side: "Side" } } },
    surface: { name: "Surface", control: "boolean" },
    anchor: { table: { disable: true } },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: {
    anchor: pointAnchor(80, 80),
    placement: "below",
    surface: true,
    children: <p className="p-md typo-label-1-regular text-label-normal">Popover 내용</p>,
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default", parameters: floatingDocs(180) };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: { ...ALL_VARIANTS_PARAMETERS, ...floatingDocs(240) },
  render: () => (
    <VariantGrid columns={2}>
      {(["below", "side"] as const).map((placement) => (
        <AnchorBoxCell
          key={placement}
          label={`Placement=${placement === "below" ? "Below" : "Side"}, Surface=True`}
          className="h-[calc(var(--size-control-xl)*3)] w-[var(--size-menu-w)]"
        >
          {(anchor) => (
            <Popover anchor={anchor} placement={placement}>
              <p className="p-md typo-label-1-regular text-label-normal">Popover 내용</p>
            </Popover>
          )}
        </AnchorBoxCell>
      ))}
    </VariantGrid>
  ),
};
