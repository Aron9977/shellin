import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Divider } from "./Divider";

/**
 * Figma: Divider/Divider (21:48395). Variant=Normal, Vertical=True | False.
 * Opacity: Figma 인스턴스에서 투명도만 낮춘 곳 (28 = GNB·설정, 35 = GNB 인박스 검색창 아래, 52 = 시간표 요일 줄 아래)
 */
const meta = {
  title: "Components/Divider",
  component: Divider,
  argTypes: {
    vertical: { name: "Vertical", control: "boolean" },
    opacity: { name: "Opacity", options: [undefined, 52, 35, 28], control: { type: "radio", labels: { undefined: "100", 52: "52", 35: "35", 28: "28" } } },
    className: { table: { disable: true } },
  },
  args: { vertical: false },
  render: (args) => (
    <div className={args.vertical ? "flex h-control-xl" : "w-today"}>
      <Divider {...args} />
    </div>
  ),
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      <VariantCell label="Variant=Normal, Vertical=False">
        <div className="w-today">
          <Divider />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Normal, Vertical=True">
        <div className="flex h-control-xl">
          <Divider vertical />
        </div>
      </VariantCell>
      {/* 시간표 요일 줄 아래 */}
      <VariantCell label="Variant=Normal, Vertical=False, Opacity=52">
        <div className="w-today">
          <Divider opacity={52} />
        </div>
      </VariantCell>
      {/* GNB 인박스 검색창 아래 */}
      <VariantCell label="Variant=Normal, Vertical=False, Opacity=35">
        <div className="w-today">
          <Divider opacity={35} />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Normal, Vertical=True, Opacity=35">
        <div className="flex h-control-xl">
          <Divider vertical opacity={35} />
        </div>
      </VariantCell>
      {/* GNB 컨트롤 탭·설정 화면·시간표 헤더 / GNB 아이콘 메뉴와 패널 사이 */}
      <VariantCell label="Variant=Normal, Vertical=False, Opacity=28">
        <div className="w-today">
          <Divider opacity={28} />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Normal, Vertical=True, Opacity=28">
        <div className="flex h-control-xl">
          <Divider vertical opacity={28} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
