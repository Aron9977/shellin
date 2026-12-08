import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Divider } from "./Divider";
import { ListCell } from "./ListCell";
import { ListSection } from "./ListSection";
import { TextButton } from "./TextButton";

/**
 * Figma: List Section (381:80754). Property 1=Default, Title 켜고 끄기.
 * 안은 슬롯이다: List Cell 3개와 그 사이 Divider(가로)를 넣은 예시. Divider는 List Section이 넣지 않고 슬롯에 직접 넣는다.
 */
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
  argTypes: { title: { name: "┗ Title", control: "text" }, children: { table: { disable: true } } },
  args: { title: "Title", children: null },
  render: (args) => (
    <div className="w-[var(--layout-setting-column-width)]">
      <ListSection {...args}>{cells}</ListSection>
    </div>
  ),
} satisfies Meta<typeof ListSection>;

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
