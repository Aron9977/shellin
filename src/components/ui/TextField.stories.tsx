import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Icon } from "./Icon";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878)
 * Home에서 쓰는 Variant=Truncate, Size=32px, Error=False, Disable=False만.
 * Input·Active는 입력하고 포커스하면 바뀌는 실제 상태다.
 */
type Args = React.ComponentProps<typeof TextField> & { showLeadingIcon: boolean };

const meta = {
  title: "TextField",
  component: TextField,
  argTypes: {
    variant: { name: "Variant", options: ["truncate"], control: { type: "radio", labels: { truncate: "Truncate" } } },
    size: { name: "Size", options: ["32px"], control: { type: "radio", labels: { "32px": "32px" } } },
    placeholder: { name: "Placeholder", control: "text" },
    showLeadingIcon: { name: "Leading Icon", control: "boolean" },
    leadingIcon: { table: { disable: true } },
    label: { name: "label (스크린리더)" },
  },
  args: {
    variant: "truncate",
    size: "32px",
    placeholder: "일정을 검색하세요",
    showLeadingIcon: true,
    label: "일정 검색",
  },
  render: ({ showLeadingIcon, ...args }) => (
    <div className="w-today">
      <TextField {...args} leadingIcon={showLeadingIcon ? <Icon name="search" /> : undefined} />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Truncate: Story = { name: "Variant=Truncate, Size=32px" };
