import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { iconNames, type IconName } from "@/icons";
import { SegmentedControl } from "./SegmentedControl";

type Args = React.ComponentProps<typeof SegmentedControl<"control" | "inbox">> & {
  /** 스토리 전용: Resource/Button "Leading Icon"을 모든 옵션에 넣어 본다 */
  leadingIcon?: IconName;
};

/** Figma: Segmented Control (21:48484). Home에서 쓰는 Variant=Solid, Size=Small만. */
const meta = {
  title: "Segmented Control",
  component: SegmentedControl<"control" | "inbox">,
  argTypes: {
    variant: { name: "Variant", options: ["solid"], control: { type: "radio", labels: { solid: "Solid" } } },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    value: {
      name: "Active",
      options: ["control", "inbox"],
      control: { type: "radio", labels: { control: "컨트롤", inbox: "인박스" } },
    },
    leadingIcon: {
      name: "Leading Icon (Resource/Button)",
      options: [undefined, ...iconNames],
      control: { type: "select" },
    },
    options: { table: { disable: true } },
    onChange: { table: { disable: true } },
    label: { name: "label (스크린리더)" },
  },
  args: {
    variant: "solid",
    size: "small",
    value: "inbox",
    label: "패널 전환",
    options: [
      { value: "control", label: "컨트롤" },
      { value: "inbox", label: "인박스" },
    ],
    onChange: () => {},
  },
  render: function Render({ leadingIcon, ...args }) {
    const [, updateArgs] = useArgs();
    return (
      <SegmentedControl
        {...args}
        options={args.options.map((o) => ({ ...o, leadingIcon }))}
        className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
        onChange={(value) => updateArgs({ value })}
      />
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Solid: Story = { name: "Variant=Solid, Size=Small" };
