import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { GuidePopover, type GuidePopoverPlacement, type GuidePopoverTailDirection } from "./GuidePopover";

/**
 * Guide Popover (Figma Components Library "Popover" 525:228284 (Shellin-Redesign), 2026-12-15). 단계별 안내 카드 (이전 이름 Coach Mark 카드).
 * Title(Single Line | Multi Line) · Heading(글자) · Description · Step/Total(단계 번호) · 닫기 · Sub/Main Action · Placement(Top | Bottom | Left | Right → 꼬리는 반대쪽 가장자리)
 * 여기서는 anchor 없이 제자리에 그린다. 대상 옆에 뜨는 모습은 Compositions/Onboarding에서 본다.
 */
type Args = Omit<React.ComponentProps<typeof GuidePopover>, "placement" | "anchor" | "onClose" | "onSubAction" | "onMainAction" | "subAction" | "mainAction" | "onSelectStep"> & {
  /** 보기용: 번호를 눌러 단계 이동 (onSelectStep) */
  selectStep: boolean;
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
const TAIL_DIRECTION_LABELS: Record<GuidePopoverTailDirection, string> = { start: "Start", center: "Center", end: "End" };
const noop = () => {};

const meta = {
  title: "Components/Guide Popover",
  // placement·close 컨트롤은 보기용 선택지라 타입이 달라 맞춰 준다 (render에서 실제 값으로 바꾼다)
  component: GuidePopover as unknown as React.ComponentType<Args>,
  argTypes: {
    variant: { name: "Variant", options: ["default", "welcome"], control: { type: "radio", labels: { default: "Default", welcome: "Welcome" } } },
    heading: { name: "Title (글자)", control: "text" },
    title: { name: "Title", options: ["single-line", "multi-line"], control: { type: "radio", labels: { "single-line": "Single Line", "multi-line": "Multi Line" } } },
    description: { name: "Description", control: "text" },
    step: { name: "Step", control: { type: "number", min: 1 } },
    total: { name: "Total (번호 개수)", control: { type: "number", min: 1, max: 7 } },
    selectStep: { name: "Select Step (번호 누르기, 코드 전용)", control: "boolean" },
    mainHighlight: { name: "Main Highlight (코드 전용)", control: "boolean" },
    nudge: { name: "Nudge (바꿀 때마다 Main Action 반짝임, 코드 전용)", control: { type: "number", min: 0 } },
    placement: {
      name: "Placement",
      options: [...PLACEMENTS, "none"],
      control: { type: "radio", labels: { ...PLACEMENT_LABELS, none: "없음 (꼬리 없음)" } },
    },
    tailDirection: {
      name: "Tail Direction (코드 전용, anchor 없을 때)",
      options: ["start", "center", "end"],
      control: { type: "radio", labels: TAIL_DIRECTION_LABELS },
    },
    close: { name: "Close (x)", control: "boolean" },
    subAction: { name: "Sub Action", control: "text" },
    mainAction: { name: "Main Action", control: "text" },
  },
  args: {
    variant: "default",
    selectStep: true,
    mainHighlight: false,
    nudge: 0,
    heading: "떠오른 일을 적고 Enter",
    title: "single-line",
    description: "날짜는 나중에 정해도 돼요.",
    step: 1,
    total: 5,
    placement: "bottom",
    tailDirection: "start",
    close: true,
    subAction: "건너뛰기",
    mainAction: "다음",
  },
  render: ({ placement, close, subAction, mainAction, selectStep, ...args }) => (
    // 꼬리가 판 밖으로 나오므로 둘레에 자리를 둔다
    <div className="p-md">
      <GuidePopover
        {...args}
        placement={placement === "none" ? undefined : placement}
        onSelectStep={selectStep ? noop : undefined}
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
const LONG_TITLE = "One Line Paragraph\nTwo Line Paragraph";
const DESCRIPTION = "투두리스트는 오늘 할 일, 타임블록은 시간이 정해져요.";
const ACTIONS = { onClose: noop, subAction: "건너뛰기", onSubAction: noop, mainAction: "다음", onMainAction: noop };

/**
 * 줄: Placement, 칸: 내용 (모두 있음 / Description 없음 / Title 여러 줄 / 단계 7) + 버튼·단계·닫기 없음
 * + Placement × Tail Direction(Center, End): 꼬리가 판 몸통(background/elevated)에 붙는지 버튼 줄(fill/normal)에 붙는지
 */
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
              <GuidePopover heading={TITLE} description={DESCRIPTION} step={3} total={5} placement={placement} {...ACTIONS} />
            </div>
          </VariantCell>,
          <VariantCell key={placement + "d"} label={`Placement=${name}, Title=Multi Line, Description=False`}>
            <div className="p-xs">
              <GuidePopover heading={LONG_TITLE} title="multi-line" step={3} total={5} placement={placement} {...ACTIONS} />
            </div>
          </VariantCell>,
        ];
      })}
      {PLACEMENTS.flatMap((placement) =>
        (["center", "end"] as const).map((direction) => (
          <VariantCell
            key={placement + direction}
            label={`Placement=${PLACEMENT_LABELS[placement]}, Tail Direction=${TAIL_DIRECTION_LABELS[direction]}${
              placement === "top" || ((placement === "left" || placement === "right") && direction === "end") ? " (꼬리가 버튼 줄에)" : ""
            }`}
          >
            <div className="p-xs">
              <GuidePopover heading={TITLE} title="multi-line" step={3} total={5} placement={placement} tailDirection={direction} {...ACTIONS} />
            </div>
          </VariantCell>
        )),
      )}
      <VariantCell label="Placement 없음 (꼬리 없음), Step 7">
        <div className="p-xs">
          <GuidePopover heading={TITLE} description={DESCRIPTION} step={6} total={7} {...ACTIONS} />
        </div>
      </VariantCell>
      <VariantCell label="Select Step=True (번호를 눌러 단계 이동, 온보딩)">
        <div className="p-xs">
          <GuidePopover heading={TITLE} description={DESCRIPTION} step={2} total={5} placement="bottom" onSelectStep={noop} {...ACTIONS} subAction="이전" />
        </div>
      </VariantCell>
      <VariantCell label="Main Highlight=True (온보딩 마지막 시작하기)">
        <div className="p-xs">
          <GuidePopover heading={TITLE} description={DESCRIPTION} step={5} total={5} placement="right" {...ACTIONS} subAction="이전" mainAction="시작하기" mainHighlight />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Welcome (온보딩 시작 카드, Figma 522:80754)">
        <div className="p-xs">
          <GuidePopover variant="welcome" heading="환영합니다" description="간단한 사용법을 알려드릴게요" subAction="건너뛰기" onSubAction={noop} mainAction="시작하기" onMainAction={noop} />
        </div>
      </VariantCell>
      <VariantCell label="Step·Close·Sub Action 없음, Main Action만">
        <div className="p-xs">
          <GuidePopover heading={TITLE} description={DESCRIPTION} placement="top" mainAction="완료" onMainAction={noop} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
