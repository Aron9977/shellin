import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection, VariantSections } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { iconNames, type IconName } from "@/icons";
import { Segment } from "./Segment";
import { SegmentedControl } from "./SegmentedControl";

/**
 * Figma: Segmented Control (21:48484). Home에서 쓰는 Variant=Solid, Size=Small만.
 * Segment 1, 2, 3은 Segment(이전 이름 Resource/Button)이고, Label과 Leading Icon은 각 Segment에서 따로 정한다 (Figma 중첩 인스턴스 속성).
 * Segment 3은 보이기를 켜면 나온다 (컴포넌트는 넣은 Segment 수만큼 그린다).
 */
type SegmentValue = "segment-1" | "segment-2" | "segment-3";

type Args = {
  variant: "solid";
  size: "small";
  /** 활성 Segment */
  value: SegmentValue;
  ariaLabel: string;
  /** Segment 1 · Segment "Label" */
  segment1: string;
  /** Segment 2 · Segment "Label" */
  segment2: string;
  /** Segment 3 보이기 */
  showSegment3: boolean;
  /** Segment 3 · Segment "Label" */
  segment3: string;
  /** Segment 1 · Segment "Leading Icon" */
  segment1Icon?: IconName;
  /** Segment 2 · Segment "Leading Icon" */
  segment2Icon?: IconName;
  /** Segment 3 · Segment "Leading Icon" */
  segment3Icon?: IconName;
};

const SEGMENT_LABELS: Record<SegmentValue, string> = {
  "segment-1": "Segment 1",
  "segment-2": "Segment 2",
  "segment-3": "Segment 3",
};

const meta = {
  title: "Segmented Control",
  argTypes: {
    variant: { name: "Variant", options: ["solid"], control: { type: "radio", labels: { solid: "Solid" } } },
    size: { name: "Size", options: ["small"], control: { type: "radio", labels: { small: "Small" } } },
    value: {
      name: "Active",
      options: ["segment-1", "segment-2", "segment-3"],
      control: { type: "radio", labels: SEGMENT_LABELS },
    },
    segment1: { name: "Segment 1 · Label", control: "text" },
    segment1Icon: { name: "Segment 1 · Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    segment2: { name: "Segment 2 · Label", control: "text" },
    segment2Icon: { name: "Segment 2 · Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    showSegment3: { name: "Segment 3", control: "boolean" },
    segment3: { name: "Segment 3 · Label", control: "text", if: { arg: "showSegment3" } },
    segment3Icon: {
      name: "Segment 3 · Leading Icon",
      options: [undefined, ...iconNames],
      control: { type: "select" },
      if: { arg: "showSegment3" },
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
    showSegment3: false,
    segment3: "설정",
  },
  render: function Render({ value, ariaLabel, segment1, segment2, showSegment3, segment3, segment1Icon, segment2Icon, segment3Icon }) {
    const [, updateArgs] = useArgs<Args>();
    const hasIcon = Boolean(segment1Icon || segment2Icon || (showSegment3 && segment3Icon));
    return (
      <SegmentedControl
        ariaLabel={ariaLabel}
        value={value}
        onChange={(next) => updateArgs({ value: next })}
        className={
          // Leading Icon을 넣으면 그만큼 넓혀 Label이 잘리지 않게 한다
          showSegment3
            ? hasIcon
              ? "w-[calc(var(--size-control-md)*8-var(--space-2xs))]"
              : "w-[calc(var(--size-control-md)*6-var(--space-2xs))]"
            : hasIcon
              ? "w-[calc(var(--size-control-md)*5-var(--space-2xs))]"
              : "w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
        }
      >
        <Segment value="segment-1" label={segment1} leadingIcon={segment1Icon} />
        <Segment value="segment-2" label={segment2} leadingIcon={segment2Icon} />
        {showSegment3 && <Segment value="segment-3" label={segment3} leadingIcon={segment3Icon} />}
      </SegmentedControl>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantSections>
      <VariantSection title="Segment 2개">
        <VariantGrid columns={2}>
          {(["segment-1", "segment-2"] as const).map((value) => (
            <VariantCell key={value} label={`Variant=Solid, Size=Small, Active=${SEGMENT_LABELS[value]}`}>
              <SegmentedControl ariaLabel="패널 전환" value={value} onChange={() => {}} className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]">
                <Segment value="segment-1" label="컨트롤" />
                <Segment value="segment-2" label="인박스" />
              </SegmentedControl>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
      <VariantSection title="Segment 3개">
        <VariantGrid columns={3}>
          {(["segment-1", "segment-2", "segment-3"] as const).map((value) => (
            <VariantCell key={value} label={`Variant=Solid, Size=Small, Active=${SEGMENT_LABELS[value]}`}>
              <SegmentedControl ariaLabel="보기" value={value} onChange={() => {}} className="w-[calc(var(--size-control-md)*6-var(--space-2xs))]">
                <Segment value="segment-1" label="3일" />
                <Segment value="segment-2" label="5일" />
                <Segment value="segment-3" label="주" />
              </SegmentedControl>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
    </VariantSections>
  ),
};
