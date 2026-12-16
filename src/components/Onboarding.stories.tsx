import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CoachMark } from "./ui/CoachMark";
import { GuidePopover } from "./ui/GuidePopover";
import { Onboarding, ONBOARDING_ACTION_TOTAL, ONBOARDING_STEPS, type OnboardingStepId } from "./Onboarding";

/**
 * Onboarding (Figma에 아직 없음 → 코드 먼저, 2026-12-14. 흐름은 2026-12-15 PRD 5장 "첫 사용 안내").
 * Step = 지금 단계. 그 단계의 대상(`data-onboarding` 속성, 주인공 행은 `data-task-id`까지) 옆에 Guide Popover가 뜨고(건너뛴 뒤 안내는 Coach Mark),
 * 나머지 화면은 Dim으로 어두워진다(밝게 보이는 곳만 뚫림).
 * 여기서는 홈 화면 자리를 흉내 낸 가짜 대상 상자로 말풍선과 막이 따라가는 것을 본다. 실제 홈 위에서는 Screens/Home의 Onboarding으로 본다.
 */
type Args = Omit<React.ComponentProps<typeof Onboarding>, "step" | "taskId"> & {
  /** 보기용: 없음 = null */
  step: OnboardingStepId | "none";
};

const STEP_IDS = Object.keys(ONBOARDING_STEPS) as OnboardingStepId[];
const STEP_LABELS: Record<OnboardingStepId, string> = {
  start: "Start (시작 카드)",
  write: "Write (적기)",
  today: "Today (투두로)",
  time: "Time (시간표로)",
  adjust: "Adjust (시간 조정)",
  check: "Check (체크)",
  help: "Help (건너뛴 뒤 ? 안내)",
  tab: "Tab (처음 끝낸 뒤 Tab 전환 안내)",
};
/** 가짜 주인공 일정 id */
const HERO = "hero";
const noop = () => {};

/** 가짜 대상 상자 */
function Target({ name, label, taskId, className }: { name: string; label?: string; taskId?: string; className?: string }) {
  return (
    <div
      data-onboarding={name}
      data-task-id={taskId}
      className={`typo-caption-1-regular flex h-control-xl items-center rounded-md bg-fill-normal px-sm text-label-alternative ${className ?? ""}`}
    >
      {label ?? name}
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
      // 주소의 args(&args=step:today)로도 고를 수 있게 타입을 적어 둔다
      type: "string",
      options: [...STEP_IDS, "none"],
      control: { type: "select", labels: { ...STEP_LABELS, none: "없음 (null)" } },
    },
    playing: { name: "Playing", control: "boolean" },
    onSkip: { table: { disable: true } },
    onNext: { table: { disable: true } },
    onPrev: { table: { disable: true } },
    onSelectStep: { table: { disable: true } },
  },
  args: { step: "start", playing: false, onSkip: noop, onNext: noop, onPrev: noop, onSelectStep: noop },
  render: ({ step, ...args }) => (
    <>
      {/* 홈 화면 자리: GNB(도움말 · 인박스 행 · 입력창) | 투두리스트(주인공 행) | 타임블록 */}
      <div className="flex h-screen gap-xs p-md">
        <div className="flex flex-col items-center justify-end">
          <Target name="help" label="?" />
        </div>
        <div className="flex w-gnb flex-col gap-xs">
          <Target name="panel-switch" label="panel-switch (컨트롤·인박스)" className="self-start" />
          <Target name="inbox-row" label="inbox-row (주인공)" taskId={HERO} />
          <div className="flex-1" />
          <Target name="input-field" label="input-field (입력칸)" />
        </div>
        <div data-onboarding="today-panel" className="flex w-today flex-col gap-xs rounded-2xl bg-background-normal p-sm pt-5xl">
          <Target name="today-row" label="today-row (주인공)" taskId={HERO} />
          <Target name="today-row" label="today-row (다른 일정)" taskId="other" />
        </div>
        <div data-onboarding="timeblock-panel" className="flex min-w-0 flex-1 items-start rounded-2xl bg-background-normal p-sm pt-5xl">
          <Target name="timeblock" label="timeblock (주인공)" taskId={HERO} className="w-today" />
        </div>
      </div>
      <Onboarding {...args} taskId={HERO} step={step === "none" ? null : step} />
    </>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 단계마다의 카드 (대상·막 없이 제자리에): 시작 카드 Guide Popover Welcome, 동작 단계 Guide Popover, 건너뛴 뒤 Coach Mark */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {STEP_IDS.map((id) => {
        const s = ONBOARDING_STEPS[id];
        return (
          <VariantCell key={id} label={`Step=${STEP_LABELS[id]}`}>
            <div className="p-xs">
              {id === "help" || id === "tab" ? (
                <CoachMark label={s.title} tailSide={s.nudgeTail} tailDirection="center" />
              ) : (
                <GuidePopover
                  variant={s.variant}
                  heading={s.title}
                  title={s.titleLine}
                  description={s.description}
                  step={s.number}
                  total={s.number ? ONBOARDING_ACTION_TOTAL : undefined}
                  onSelectStep={s.number ? noop : undefined}
                  placement={s.placement}
                  onClose={s.number ? noop : undefined}
                  subAction={s.variant === "welcome" ? s.skip : s.prev}
                  onSubAction={noop}
                  mainAction={s.next}
                  onMainAction={noop}
                />
              )}
            </div>
          </VariantCell>
        );
      })}
    </VariantGrid>
  ),
};
