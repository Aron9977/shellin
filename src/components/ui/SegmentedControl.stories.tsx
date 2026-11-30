import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { iconNames, type IconName } from "@/icons";
import { ResourceButton } from "./ResourceButton";
import { SegmentedControl } from "./SegmentedControl";

/**
 * Figma: Segmented Control (21:48484). Home에서 쓰는 Variant=Solid, Size=Small만.
 * Segment 1, 2는 Resource/Button이고, Label은 각 Segment에서 입력한다.
 */
type Args = {
  variant: "solid";
  size: "small";
  /** 활성 Segment */
  value: "segment-1" | "segment-2";
  ariaLabel: string;
  /** Segment 1 · Resource/Button "Label" */
  segment1: string;
  /** Segment 2 · Resource/Button "Label" */
  segment2: string;
  /** 두 Segment의 Resource/Button "Leading Icon" (스토리에서 같이 바꿔 본다) */
  leadingIcon?: IconName;
};

const meta = {
  title: "Segmented Control",
  argTypes: {
    variant: { name: "Variant", options: ["solid"], control: { type: "radio", labels: { solid: "Solid" } } },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    value: {
      name: "Active",
      options: ["segment-1", "segment-2"],
      control: { type: "radio", labels: { "segment-1": "Segment 1", "segment-2": "Segment 2" } },
    },
    segment1: { name: "Segment 1 · Label", control: "text" },
    segment2: { name: "Segment 2 · Label", control: "text" },
    leadingIcon: {
      name: "Segment · Leading Icon",
      options: [undefined, ...iconNames],
      control: { type: "select" },
    },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: {
    variant: "solid",
    size: "small",
    value: "segment-2",
    ariaLabel: "패널 전환",
    segment1: "컨트롤",
    segment2: "인박스",
  },
  render: function Render({ value, ariaLabel, segment1, segment2, leadingIcon }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <SegmentedControl
        ariaLabel={ariaLabel}
        value={value}
        onChange={(next) => updateArgs({ value: next })}
        className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
      >
        <ResourceButton value="segment-1" label={segment1} leadingIcon={leadingIcon} />
        <ResourceButton value="segment-2" label={segment2} leadingIcon={leadingIcon} />
      </SegmentedControl>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Solid: Story = { name: "Variant=Solid, Size=Small" };
