import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ListCell } from "./ListCell";
import { ListSection } from "./ListSection";
import { TextButton } from "./TextButton";

/** Figma: List Section (381:80754). Property 1=Default, Title 켜고 끄기 */
const meta = {
  title: "List Section",
  component: ListSection,
  argTypes: { title: { name: "┗ Title", control: "text" }, children: { table: { disable: true } } },
  args: {
    title: "Title",
    children: (
      <div className="px-2xs py-2xs">
        <ListCell label="텍스트" verticalAlign="center" trailingContent={<TextButton variant="assistive">Edit</TextButton>} />
      </div>
    ),
  },
  render: (args) => (
    <div className="w-[var(--layout-setting-column-width)]">
      <ListSection {...args} />
    </div>
  ),
} satisfies Meta<typeof ListSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const Row = () => (
  <div className="px-2xs py-2xs">
    <ListCell label="텍스트" verticalAlign="center" trailingContent={<TextButton variant="assistive">Edit</TextButton>} />
  </div>
);

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[true, false].map((title) => (
        <VariantCell key={String(title)} label={`Property 1=Default, Title=${title ? "True" : "False"}`}>
          <div className="w-[var(--layout-setting-column-width)]">
            <ListSection title={title ? "Title" : undefined}>
              <Row />
            </ListSection>
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
