import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { FavoriteButton } from "./FavoriteButton";

/** Figma: Favorite Button (42:77505). Active = True | False, Size = Small. 누르면 Active가 바뀐다. */
const meta = {
  title: "Favorite Button",
  component: FavoriteButton,
  argTypes: {
    active: { name: "Active", control: "boolean" },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
  },
  args: { active: false, size: "small" },
  render: function Render(args) {
    const [{ active }, updateArgs] = useArgs();
    return <FavoriteButton {...args} onClick={() => updateArgs({ active: !active })} />;
  },
} satisfies Meta<typeof FavoriteButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = { name: "Active=True", args: { active: true } };
export const Inactive: Story = { name: "Active=False", args: { active: false } };
