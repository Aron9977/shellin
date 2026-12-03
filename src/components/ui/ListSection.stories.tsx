import type { Meta, StoryObj } from "@storybook/nextjs-vite";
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
  decorators: [
    (Story) => (
      <div className="w-[var(--layout-setting-column-width)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ListSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Property 1=Default, Title=True" };
export const NoTitle: Story = { name: "Property 1=Default, Title=False", args: { title: undefined } };
