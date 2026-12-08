import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ListCell } from "./ListCell";
import { ListSection } from "./ListSection";
import { TextButton } from "./TextButton";

/**
 * Figma: List Section (381:80754). Property 1=Default, Title 켜고 끄기.
 * 안은 슬롯이다: List Cell을 2~3개 넣은 예시. 셀 사이 Divider는 List Section이 자동으로 넣는다.
 */
/** 셀 3개. 컴포넌트 하나로 감싸면 슬롯에 한 덩어리로 들어가 Divider가 생기지 않으니 배열로 넘긴다 */
const cells = [1, 2, 3].map((n) => (
  <ListCell key={n} label="텍스트" verticalAlign="center" trailingContent={<TextButton variant="assistive">Edit</TextButton>} />
));

const meta = {
  title: "List Section",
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
