import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection, VariantSections } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { CoachMark, type CoachMarkColor, type CoachMarkTailDirection, type CoachMarkTailSide } from "./CoachMark";

/**
 * Coach Mark (Figma Components Library 40182:9383, 2026-12-15). 대상에 붙는 말풍선 넛지. 꼬리 쪽으로 살짝 움직인다.
 * Color = Neutral | Blue, Tail Side = Bottom | Top | Left | Right, Tail Direction = Start | Center | End, Label,
 * Leading Icon(코드 먼저, 2026-12-16. 온보딩 Tab 전환 안내는 keyboard-01)
 * 여기서는 anchor 없이 제자리에 그린다. 대상에 붙는 모습(자동으로 방향·꼬리 조정)은 Compositions/Onboarding에서 본다.
 */
const COLORS: CoachMarkColor[] = ["neutral", "blue"];
const SIDES: CoachMarkTailSide[] = ["bottom", "top", "left", "right"];
const DIRECTIONS: CoachMarkTailDirection[] = ["start", "center", "end"];
const cap = (v: string) => v[0].toUpperCase() + v.slice(1);
const labels = (values: string[]) => Object.fromEntries(values.map((v) => [v, cap(v)]));

const meta = {
  title: "Components/Coach Mark",
  component: CoachMark,
  argTypes: {
    label: { name: "Label", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    color: { name: "Color", options: COLORS, control: { type: "radio", labels: labels(COLORS) } },
    tailSide: { name: "Tail Side", options: SIDES, control: { type: "radio", labels: labels(SIDES) } },
    tailDirection: { name: "Tail Direction", options: DIRECTIONS, control: { type: "radio", labels: labels(DIRECTIONS) } },
    anchor: { table: { disable: true } },
  },
  args: { label: "Bio", color: "neutral", tailSide: "bottom", tailDirection: "start" },
  // 꼬리가 말풍선 밖으로 나오므로 둘레에 자리를 둔다
  decorators: [(Story) => <div className="p-md">{Story()}</div>],
} satisfies Meta<typeof CoachMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 묶음: Color, 줄: Tail Side, 칸: Tail Direction. 맨 아래 묶음: Leading Icon */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantSections>
      {COLORS.map((color) => (
        <VariantSection key={color} title={`Color=${cap(color)}`}>
          <VariantGrid columns={3}>
            {SIDES.flatMap((side) =>
              DIRECTIONS.map((direction) => (
                <VariantCell key={side + direction} label={`Tail Side=${cap(side)}, Tail Direction=${cap(direction)}`}>
                  <div className="p-xs">
                    <CoachMark label="Bio" color={color} tailSide={side} tailDirection={direction} />
                  </div>
                </VariantCell>
              )),
            )}
          </VariantGrid>
        </VariantSection>
      ))}
      <VariantSection title="Leading Icon">
        <VariantGrid columns={2}>
          {COLORS.map((color) => (
            <VariantCell key={color} label={`Color=${cap(color)}, Leading Icon=keyboard-01`}>
              <div className="p-xs">
                <CoachMark label="Tab 버튼으로 전환" leadingIcon="keyboard-01" color={color} tailSide="left" tailDirection="center" />
              </div>
            </VariantCell>
          ))}
        </VariantGrid>
      </VariantSection>
    </VariantSections>
  ),
};
