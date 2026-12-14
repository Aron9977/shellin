import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, AnchoredCell, VariantGrid, floatingDocs } from "@/stories/VariantGrid";
import { TaskMenu } from "./TaskMenu";
import { pointAnchor } from "./ui/Popover";

/** Task Menu (2026-12-04, Figma에 아직 없음). 일정을 우클릭하면 뜨는 메뉴: 수정, 삭제 */
const meta = {
  title: "Components/Task Item/Resource/Task Menu",
  component: TaskMenu,
  argTypes: {
    title: { name: "일정 제목", control: "text" },
    actions: {
      name: "Actions (보일 항목)",
      options: ["edit", "select", "reveal", "delete"],
      control: { type: "check", labels: { edit: "수정", select: "선택 (인박스 행)", reveal: "이동 (현황 목록 행)", delete: "삭제" } },
    },
    anchor: { table: { disable: true } },
    onSelect: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: { anchor: pointAnchor(80, 80), title: "케이크 예약", actions: ["edit", "delete"] },
} satisfies Meta<typeof TaskMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default", parameters: floatingDocs(230) };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: { ...ALL_VARIANTS_PARAMETERS, ...floatingDocs(260) },
  render: () => (
    <VariantGrid>
      <AnchoredCell label="Actions=수정·삭제 (기본: 투두리스트·타임블록)" className="h-[calc(var(--size-control-xl)*3)] w-[var(--size-menu-min-w)]">
        {(anchor) => <TaskMenu anchor={anchor} title="케이크 예약" onSelect={() => {}} onClose={() => {}} />}
      </AnchoredCell>
      <AnchoredCell label="Actions=수정·선택·삭제 (인박스 행)" className="h-[calc(var(--size-control-xl)*4)] w-[var(--size-menu-min-w)]">
        {(anchor) => <TaskMenu anchor={anchor} title="케이크 예약" actions={["edit", "select", "delete"]} onSelect={() => {}} onClose={() => {}} />}
      </AnchoredCell>
      <AnchoredCell label="Actions=수정·이동·삭제 (GNB 현황 목록 행)" className="h-[calc(var(--size-control-xl)*4)] w-[var(--size-menu-min-w)]">
        {(anchor) => <TaskMenu anchor={anchor} title="케이크 예약" actions={["edit", "reveal", "delete"]} onSelect={() => {}} onClose={() => {}} />}
      </AnchoredCell>
    </VariantGrid>
  ),
};
