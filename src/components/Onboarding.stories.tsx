import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CoachMark } from "./ui/CoachMark";
import { GuidePopover } from "./ui/GuidePopover";
import { Onboarding, ONBOARDING_STEPS, type OnboardingStepId } from "./Onboarding";

/**
 * Onboarding (Figma에 아직 없음 → 코드 먼저, 2026-12-14). 홈 화면 첫 사용자 안내.
 * Step = 지금 단계. 그 단계의 대상(`data-onboarding` 속성) 옆에 Guide Popover가 뜨고, 대상에는 Coach Mark 말풍선이 붙는다.
 * 여기서는 홈 화면 자리를 흉내 낸 가짜 대상 상자 다섯 개로 카드와 말풍선이 따라가는 것을 본다.
 */
type Args = Omit<React.ComponentProps<typeof Onboarding>, "step"> & {
  /** 보기용: 없음 = null */
  step: OnboardingStepId | "none";
};

const STEP_IDS = ONBOARDING_STEPS.map((s) => s.id);
const noop = () => {};

/** 가짜 대상 상자 */
function Target({ name, className }: { name: string; className?: string }) {
  return (
    <div
      data-onboarding={name}
      className={`typo-caption-1-regular flex h-control-xl items-center rounded-md bg-fill-normal px-sm text-label-alternative ${className ?? ""}`}
    >
      {name}
    </div>
  );
}

const meta = {
  title: "Compositions/Onboarding",
  // step 컨트롤은 "없음"이 있어 타입이 달라 맞춰 준다 (render에서 null로 바꾼다)
  component: Onboarding as unknown as React.ComponentType<Args>,
  argTypes: {
    step: {
      name: "Step",
      // 주소의 args(&args=step:drag)로도 고를 수 있게 타입을 적어 둔다
      type: "string",
      options: [...STEP_IDS, "none"],
      control: { type: "select", labels: { none: "없음 (null)" } },
    },
    onSkip: { table: { disable: true } },
    onNext: { table: { disable: true } },
  },
  args: { step: "tab", onSkip: noop, onNext: noop },
  render: ({ step, ...args }) => (
    <>
      {/* 홈 화면 자리: GNB(탭 · 인박스 행 · 입력창) | 투두리스트 | 타임블록 */}
      <div className="flex h-screen gap-xs p-md">
        <div className="flex w-gnb flex-col gap-xs">
          <Target name="tab" className="w-gnb-control" />
          <Target name="inbox-row" />
          <div className="flex-1" />
          <Target name="input" />
        </div>
        <div className="flex w-today flex-col gap-xs pt-5xl">
          <Target name="today-row" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-end pt-7xl">
          <Target name="timeblock" className="w-gnb-control" />
        </div>
      </div>
      <Onboarding {...args} step={step === "none" ? null : step} />
    </>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 다섯 단계의 Guide Popover와 Coach Mark (대상 없이 제자리에) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {ONBOARDING_STEPS.map((s, i) => (
        <VariantCell key={s.id} label={`Step=${s.id}`}>
          <div className="flex flex-col items-start gap-md p-xs">
            <GuidePopover
              heading={s.title}
              description={s.description}
              step={i + 1}
              total={ONBOARDING_STEPS.length}
              placement={s.placement}
              onClose={noop}
              subAction="건너뛰기"
              onSubAction={noop}
              mainAction={i + 1 === ONBOARDING_STEPS.length ? "완료" : "다음"}
              onMainAction={noop}
            />
            <CoachMark label={s.nudge.label} tailSide={s.nudge.tailSide} tailDirection="center" />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
