import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Divider } from "./Divider";
import { ListCell } from "./ListCell";
import { ListSection } from "./ListSection";
import { TextButton } from "./TextButton";

/**
 * Figma: List Section (381:80754). Property 1=Default, Title 켜고 끄기.
 * 안은 슬롯이다: List Cell 3개와 그 사이 Divider(가로)를 넣은 예시. Divider는 List Section이 넣지 않고 슬롯에 직접 넣는다.
 * Title(켜고 끄기)은 Figma의 불린 속성이고, 코드에서는 title을 주면 보이고 안 주면 없다. 그래서 켜고 끄는 컨트롤은 보기용이다.
 */
type Args = React.ComponentProps<typeof ListSection> & { showTitle: boolean };

const Cell = () => <ListCell label="텍스트" verticalAlign="center" trailingContent={<TextButton variant="assistive">Edit</TextButton>} />;
const cells = (
  <>
    <Cell />
    <Divider />
    <Cell />
    <Divider />
    <Cell />
  </>
);

const meta = {
  title: "Components/List Section",
  component: ListSection,
  argTypes: {
    showTitle: { name: "Title", control: "boolean" },
    title: { name: "┗ Title", control: "text", if: { arg: "showTitle" } },
    children: { table: { disable: true } },
  },
  args: { showTitle: true, title: "Title", children: null },
  render: ({ showTitle, title, ...args }) => (
    <div className="w-[var(--layout-setting-column-width)]">
      <ListSection {...args} title={showTitle ? title : undefined}>
        {cells}
      </ListSection>
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[true, false].map((title) => (
        <VariantCell key={String(title)} label={`Property 1=Default, Title=${title ? "True" : "False"}`}>
          <div className="w-[var(--layout-setting-column-width)]">
            <ListSection title={title ? "Title" : undefined}>{cells}</ListSection>
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
