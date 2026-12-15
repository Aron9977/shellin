import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { CoachMark, type CoachMarkPlacement } from "./CoachMark";

/**
 * Coach Mark (Figma에 아직 없음 → 코드 먼저, 2026-12-14). 온보딩 안내 말풍선.
 * Placement = Top | Bottom | Left | Right (판이 대상의 어느 쪽에 놓이는지 → 화살표는 반대쪽 가장자리)
 * 컴포넌트 속성: Title, Description, Step, Total, Skip, Prev, Next, Skip Label, Prev Label, Next Label (버튼 글자), Next Variant (2026-12-15)
 * Step 숫자는 Number Button이라 누를 수 있다(onSelectStep, 2026-12-15)
 * 여기서는 anchor 없이 제자리에 그린다. 대상 옆에 뜨는 모습은 Compositions/Onboarding에서 본다.
 */
type Args = Omit<React.ComponentProps<typeof CoachMark>, "placement" | "onSkip" | "onNext" | "onPrev" | "onSelectStep" | "anchor" | "highlight"> & {
  /** 보기용: 없음이면 화살표 없이 판만 */
  placement: CoachMarkPlacement | "none";
  /** 보기용: 건너뛰기·다음 보이기 */
  skip: boolean;
  prev: boolean;
  next: boolean;
};

const PLACEMENT_LABELS: Record<CoachMarkPlacement, string> = { top: "Top", bottom: "Bottom", left: "Left", right: "Right" };
const PLACEMENTS: CoachMarkPlacement[] = ["top", "bottom", "left", "right"];
const noop = () => {};

const meta = {
  title: "Components/Coach Mark",
  // placement·skip·next 컨트롤은 보기용 선택지라 타입이 달라 맞춰 준다 (render에서 실제 값으로 바꾼다)
  component: CoachMark as unknown as React.ComponentType<Args>,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["default", "welcome"],
      control: { type: "radio", labels: { default: "Default", welcome: "Welcome" } },
    },
    title: { name: "Title", control: "text" },
    description: { name: "Description", control: "text" },
    step: { name: "Step", control: { type: "number", min: 1 } },
    total: { name: "Total", control: { type: "number", min: 1 } },
    placement: {
      name: "Placement",
      options: [...PLACEMENTS, "none"],
      control: { type: "radio", labels: { ...PLACEMENT_LABELS, none: "없음 (화살표 없음)" } },
    },
    skip: { name: "Skip", control: "boolean" },
    prev: { name: "Prev", control: "boolean" },
    next: { name: "Next", control: "boolean" },
    skipLabel: { name: "Skip Label", control: "text" },
    prevLabel: { name: "Prev Label", control: "text" },
    nextLabel: { name: "Next Label", control: "text" },
    nextVariant: {
      name: "Next Variant",
      options: ["text", "primary"],
      control: { type: "radio", labels: { text: "Text (Text Button)", primary: "Primary (Solid Button)" } },
    },
  },
  args: {
    variant: "default",
    title: "떠오른 일을 적고 Enter",
    description: "날짜는 나중에 정해도 돼요.",
    step: 2,
    total: 5,
    placement: "top",
    skip: false,
    prev: true,
    next: true,
    skipLabel: "건너뛰기",
    prevLabel: "이전",
    nextLabel: "다음",
    nextVariant: "primary",
  },
  render: ({ placement, skip, prev, next, ...args }) => (
    // 화살표가 판 밖으로 나오므로 둘레에 자리를 둔다
    <div className="p-md">
      <CoachMark
        {...args}
        placement={placement === "none" ? undefined : placement}
        onSkip={skip ? noop : undefined}
        onPrev={prev ? noop : undefined}
        onNext={next ? noop : undefined}
        onSelectStep={noop}
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const TITLE = "일정을 끌어다 놓아 보세요";
const DESCRIPTION = "투두리스트는 오늘 할 일, 타임블록은 시간이 정해져요.";

/** 줄: Placement, 칸: 내용 (모두 있음 / Step 없음 / Description 없음 / 버튼 없음) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {PLACEMENTS.flatMap((placement) => {
        const name = PLACEMENT_LABELS[placement];
        return [
          <VariantCell key={placement} label={`Placement=${name}`}>
            <div className="p-xs">
              <CoachMark title={TITLE} description={DESCRIPTION} step={3} total={5} placement={placement} onSkip={noop} onNext={noop} />
            </div>
          </VariantCell>,
          <VariantCell key={placement + "step"} label={`Placement=${name}, Step=False`}>
            <div className="p-xs">
              <CoachMark title={TITLE} description={DESCRIPTION} placement={placement} onSkip={noop} onNext={noop} />
            </div>
          </VariantCell>,
          <VariantCell key={placement + "description"} label={`Placement=${name}, Description=False`}>
            <div className="p-xs">
              <CoachMark title={TITLE} step={3} total={5} placement={placement} onSkip={noop} onNext={noop} />
            </div>
          </VariantCell>,
          <VariantCell key={placement + "actions"} label={`Placement=${name}, Skip=False, Next=False`}>
            <div className="p-xs">
              <CoachMark title={TITLE} description={DESCRIPTION} step={3} total={5} placement={placement} />
            </div>
          </VariantCell>,
        ];
      })}
      <VariantCell label="Placement 없음 (화살표 없음)">
        <div className="p-xs">
          <CoachMark title={TITLE} description={DESCRIPTION} step={3} total={5} onSkip={noop} onNext={noop} />
        </div>
      </VariantCell>
      <VariantCell label="Skip=True, Next=False">
        <div className="p-xs">
          <CoachMark title={TITLE} description={DESCRIPTION} step={3} total={5} placement="right" onSkip={noop} />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Welcome (온보딩 시작 카드, Figma 522:80754)">
        <div className="p-xs">
          <CoachMark
            variant="welcome"
            title="환영합니다"
            description="간단한 사용법을 알려드릴게요"
            onSkip={noop}
            onNext={noop}
            nextLabel="시작하기"
          />
        </div>
      </VariantCell>
      <VariantCell label="Prev=True, Next Variant=Primary (온보딩 동작 단계)">
        <div className="p-xs">
          <CoachMark
            title="오늘 할 거면 투두로 끌어 놓기"
            description="'/' 표시로 제목과 설명을 나눌 수 있어요."
            step={2}
            total={5}
            placement="bottom"
            onPrev={noop}
            onNext={noop}
            nextVariant="primary"
          />
        </div>
      </VariantCell>
      <VariantCell label="Skip=False, Next Variant=Primary, Next Label=시작하기 (온보딩 체크 단계)">
        <div className="p-xs">
          <CoachMark
            title="시작했으면 체크 한 번"
            description="진행중이면 끝낼 때까지 다음 날에도 따라와요."
            step={5}
            total={5}
            placement="left"
            onPrev={noop}
            onNext={noop}
            nextLabel="시작하기"
            nextVariant="primary"
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
