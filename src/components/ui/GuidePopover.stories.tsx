import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { GuidePopover, type GuidePopoverPlacement } from "./GuidePopover";

/**
 * Guide Popover (Figma Components Library "Popover" 33710:4698, 2026-12-15). 단계별 안내 카드 (이전 이름 Coach Mark 카드).
 * Title · Description · Step/Total(단계 번호) · 닫기 · Sub/Main Action · Placement(Top | Bottom | Left | Right → 꼬리는 반대쪽 가장자리)
 * 여기서는 anchor 없이 제자리에 그린다. 대상 옆에 뜨는 모습은 Compositions/Onboarding에서 본다.
 */
type Args = Omit<React.ComponentProps<typeof GuidePopover>, "placement" | "anchor" | "onClose" | "onSubAction" | "onMainAction" | "subAction" | "mainAction"> & {
  /** 보기용: 없음이면 꼬리 없이 판만 */
  placement: GuidePopoverPlacement | "none";
  /** 보기용: 닫기(x) 보이기 */
  close: boolean;
  /** 버튼 글자. 비우면 그 버튼이 없다 */
  subAction: string;
  mainAction: string;
};

const PLACEMENT_LABELS: Record<GuidePopoverPlacement, string> = { top: "Top", bottom: "Bottom", left: "Left", right: "Right" };
const PLACEMENTS: GuidePopoverPlacement[] = ["top", "bottom", "left", "right"];
const noop = () => {};

const meta = {
  title: "Components/Guide Popover",
  // placement·close 컨트롤은 보기용 선택지라 타입이 달라 맞춰 준다 (render에서 실제 값으로 바꾼다)
  component: GuidePopover as unknown as React.ComponentType<Args>,
  argTypes: {
    title: { name: "Title", control: "text" },
    description: { name: "Description", control: "text" },
    step: { name: "Step", control: { type: "number", min: 1 } },
    total: { name: "Total (번호 개수)", control: { type: "number", min: 1, max: 7 } },
    placement: {
      name: "Placement",
      options: [...PLACEMENTS, "none"],
      control: { type: "radio", labels: { ...PLACEMENT_LABELS, none: "없음 (꼬리 없음)" } },
    },
    close: { name: "Close (x)", control: "boolean" },
    subAction: { name: "Sub Action", control: "text" },
    mainAction: { name: "Main Action", control: "text" },
  },
  args: {
    title: "떠오른 일을 적고 Enter",
    description: "날짜는 나중에 정해도 돼요.",
    step: 1,
    total: 5,
    placement: "bottom",
    close: true,
    subAction: "건너뛰기",
    mainAction: "다음",
  },
  render: ({ placement, close, subAction, mainAction, ...args }) => (
    // 꼬리가 판 밖으로 나오므로 둘레에 자리를 둔다
    <div className="p-md">
      <GuidePopover
        {...args}
        placement={placement === "none" ? undefined : placement}
        onClose={close ? noop : undefined}
        subAction={subAction || undefined}
        onSubAction={noop}
        mainAction={mainAction || undefined}
        onMainAction={noop}
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const TITLE = "일정을 끌어다 놓아 보세요";
const LONG_TITLE = "인박스의 일정을 투두리스트나\n타임블록으로 끌어다 놓아 보세요";
const DESCRIPTION = "투두리스트는 오늘 할 일, 타임블록은 시간이 정해져요.";
const ACTIONS = { onClose: noop, subAction: "건너뛰기", onSubAction: noop, mainAction: "다음", onMainAction: noop };

/** 줄: Placement, 칸: 내용 (모두 있음 / Description 없음 / Title 여러 줄 / 단계 7) + 버튼·단계·닫기 없음 */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {PLACEMENTS.flatMap((placement) => {
        const name = PLACEMENT_LABELS[placement];
        return [
          <VariantCell key={placement} label={`Placement=${name}, Title=Single Line, Description=True`}>
            <div className="p-xs">
              <GuidePopover title={TITLE} description={DESCRIPTION} step={3} total={5} placement={placement} {...ACTIONS} />
            </div>
          </VariantCell>,
          <VariantCell key={placement + "d"} label={`Placement=${name}, Title=Multi Line, Description=False`}>
            <div className="p-xs">
              <GuidePopover title={LONG_TITLE} step={3} total={5} placement={placement} {...ACTIONS} />
            </div>
          </VariantCell>,
        ];
      })}
      <VariantCell label="Placement 없음 (꼬리 없음), Step 7">
        <div className="p-xs">
          <GuidePopover title={TITLE} description={DESCRIPTION} step={6} total={7} {...ACTIONS} />
        </div>
      </VariantCell>
      <VariantCell label="Step·Close·Sub Action 없음, Main Action만">
        <div className="p-xs">
          <GuidePopover title={TITLE} description={DESCRIPTION} placement="top" mainAction="완료" onMainAction={noop} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
