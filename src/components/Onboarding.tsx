"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CoachMark, type CoachMarkTailSide } from "./ui/CoachMark";
import { GuidePopover, type GuidePopoverAnchor, type GuidePopoverPlacement } from "./ui/GuidePopover";

/**
 * Onboarding (2026-12-14, Figma에 아직 없음 → 코드 먼저)
 * 홈 화면 첫 사용자를 위한 안내. 글로 설명하지 않고 직접 해 보게 한다:
 * 한 번에 한 단계, 대상 옆에 Guide Popover(제목·설명·단계 번호·건너뛰기/다음)가 뜨고,
 * 대상 자체에는 Coach Mark 말풍선이 붙어 해 볼 동작(Tab, Enter …)을 가리킨다 (2026-12-15, 라이브러리 Popover·Coach Mark).
 * 사용자가 그 동작을 실제로 하면 다음 단계로 넘어간다.
 *
 * 이 컴포넌트는 단계 정의와 표시만 맡는다. "동작을 했는지" 판정과 단계 넘기기는 바깥(홈)이 한다.
 *   <Onboarding step={step} onSkip={finish} onNext={goNext} />
 *
 * 대상은 화면의 `data-onboarding="…"` 속성으로 찾는다 (ONBOARDING_STEPS의 selector).
 *   대상의 자리를 재서 Guide Popover와 Coach Mark의 anchor로 넘긴다. Coach Mark는 Guide Popover와 겹치지 않는 쪽(nudge.tailSide)에 붙는다. 스크롤·창 크기 변화와 0.3초마다 다시 잰다(끌거나 목록이 바뀌어도 따라간다)
 *   대상이 아직 없으면 화면 아래 가운데에 꼬리 없이 Guide Popover만 보여 준다
 *   대상이 다시 그려지느라 잠깐 사라져도(연속 두 번까지) 자리를 지켜 깜박이지 않는다
 */
type OnboardingStep = {
  id: string;
  title: string;
  description: string;
  /** 대상 요소를 찾는 selector */
  selector: string;
  /** Guide Popover가 대상의 어느 쪽에 놓이는지 */
  placement: GuidePopoverPlacement;
  /** 대상에 붙는 Coach Mark: 글자와 꼬리 쪽(대상이 있는 쪽) */
  nudge: { label: string; tailSide: CoachMarkTailSide };
};

export const ONBOARDING_STEPS = [
  {
    id: "tab",
    title: "Tab 키를 눌러 보세요",
    description: "컨트롤과 인박스를 오갈 수 있어요.",
    selector: '[data-onboarding="tab"]',
    placement: "right",
    nudge: { label: "Tab", tailSide: "top" },
  },
  {
    id: "inbox",
    title: "떠오른 일을 적고 Enter",
    description: "날짜는 나중에 정해도 돼요.",
    selector: '[data-onboarding="input"]',
    placement: "top",
    nudge: { label: "Enter", tailSide: "left" },
  },
  {
    id: "drag",
    title: "일정을 끌어다 놓아 보세요",
    description: "투두리스트는 오늘 할 일, 타임블록은 시간이 정해져요.",
    selector: '[data-onboarding="inbox-row"]',
    placement: "right",
    nudge: { label: "끌어 놓기", tailSide: "bottom" },
  },
  {
    id: "progress",
    title: "체크박스를 한 번 눌러 보세요",
    description: "한 번 누르면 진행중, 한 번 더 누르면 완료예요.",
    selector: '[data-onboarding="today-row"]',
    placement: "right",
    nudge: { label: "누르기", tailSide: "bottom" },
  },
  {
    id: "resize",
    title: "블록 아래 끝을 당겨 보세요",
    description: "15분 단위로 길이가 바뀌어요.",
    selector: '[data-onboarding="timeblock"]',
    placement: "left",
    nudge: { label: "당기기", tailSide: "top" },
  },
] as const satisfies readonly OnboardingStep[];

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]["id"];

type OnboardingProps = {
  /** 지금 단계. null이면 아무것도 그리지 않는다 */
  step: OnboardingStepId | null;
  /** "건너뛰기"를 눌렀을 때 (온보딩 끝내기) */
  onSkip: () => void;
  /** "다음"을 눌렀을 때 (동작을 하지 않고 넘기기) */
  onNext: () => void;
};

/** 다시 재는 간격(ms)과, 대상이 사라져도 자리를 지키는 횟수 */
const MEASURE_INTERVAL = 300;
const MISS_LIMIT = 2;

/** 잰 결과. 어느 단계의 것인지 같이 둬서, 단계가 바뀐 직후 이전 단계의 자리에 그리지 않는다 */
type Measured = { step: OnboardingStepId; anchor: GuidePopoverAnchor | null };

function measure(selector: string): GuidePopoverAnchor | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  // 숨겨진 요소(크기 0)는 없는 것으로 본다
  if (r.width === 0 && r.height === 0) return null;
  return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
}

const sameAnchor = (a: GuidePopoverAnchor | null, b: GuidePopoverAnchor | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height);

export function Onboarding({ step, onSkip, onNext }: OnboardingProps) {
  const [measured, setMeasured] = useState<Measured | null>(null);
  const index = ONBOARDING_STEPS.findIndex((s) => s.id === step);
  const current = index >= 0 ? ONBOARDING_STEPS[index] : null;
  const selector = current?.selector;

  useLayoutEffect(() => {
    if (!step || !selector) return;
    let misses = 0;
    const update = () => {
      const anchor = measure(selector);
      misses = anchor ? 0 : misses + 1;
      setMeasured((prev) => {
        const same = prev?.step === step;
        // 대상이 잠깐 사라진 동안은 직전 자리를 지킨다
        if (!anchor && same && prev.anchor && misses <= MISS_LIMIT) return prev;
        if (same && sameAnchor(prev.anchor, anchor)) return prev;
        return { step, anchor };
      });
    };
    // 그리기 전에 한 번 재서 단계가 바뀔 때 빈 화면이 끼지 않게 한다
    update();
    const timer = window.setInterval(update, MEASURE_INTERVAL);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [step, selector]);

  // 이 단계의 자리를 잰 뒤에만 그린다 (서버에서는 그리지 않는다)
  if (!current || !measured || measured.step !== current.id) return null;

  const isLast = index + 1 === ONBOARDING_STEPS.length;
  // 카드: 제목·설명·단계 번호, 닫기(x)와 건너뛰기는 온보딩 끝내기, 다음(마지막은 완료)은 동작하지 않고 넘기기
  const card = (anchor: GuidePopoverAnchor | null) => (
    <GuidePopover
      key={current.id}
      heading={current.title}
      description={current.description}
      step={index + 1}
      total={ONBOARDING_STEPS.length}
      placement={anchor ? current.placement : undefined}
      anchor={anchor}
      onClose={onSkip}
      subAction="건너뛰기"
      onSubAction={onSkip}
      mainAction={isLast ? "완료" : "다음"}
      onMainAction={onNext}
    />
  );
  if (measured.anchor) {
    return (
      <>
        {card(measured.anchor)}
        <CoachMark key={`${current.id}-nudge`} label={current.nudge.label} tailSide={current.nudge.tailSide} anchor={measured.anchor} />
      </>
    );
  }
  // 대상이 아직 없을 때: 화면 아래 가운데. 둘레는 포인터를 받지 않아 뒤 화면을 그대로 조작한다
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-xl z-40 flex justify-center">
      {card(null)}
    </div>,
    document.body,
  );
}
