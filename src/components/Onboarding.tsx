"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { CoachMark, type CoachMarkTailSide } from "./ui/CoachMark";
import type { IconName } from "./ui/Icon";
import { GuidePopover, type GuidePopoverPlacement, type GuidePopoverTitle, type GuidePopoverVariant } from "./ui/GuidePopover";

/** 대상의 화면 좌표와 모서리 */
type Rect = { x: number; y: number; width: number; height: number; radius?: number };

/**
 * Onboarding (2026-12-14 코드 먼저, 2026-12-15 흐름 다시 정함. PRD 5장 "첫 사용 안내", Figma 페이지 "Onboarding (첫 사용 안내)")
 * 홈 화면 첫 사용자 안내 한 단계: Dim + Highlight + Guide Popover (+ Blocker, 건너뛴 뒤 Coach Mark).
 * 일정 하나(주인공, taskId)를 끝까지 따라가며 적기 → 오늘로 → 시간에 → 시간 조정 → 체크.
 * 1~3단계는 다음을 누르면 바깥(홈)이 그 동작을 저절로 해 보인다(자동 시연). 사용자가 직접 해도 넘어간다.
 *
 * 이 컴포넌트는 단계 정의와 표시만 맡는다. 어느 단계인지와 "동작을 했는지" 판정은 바깥(홈)이 한다.
 *   <Onboarding step={step} taskId={heroId} onSkip={skip} onNext={next} />
 *
 * 단계 (Step → step)
 *   start  시작 카드(Guide Popover Welcome, Figma 522:80754): 화면 가운데, 건너뛰기(onSkip) 아래 시작하기(onNext). 화면 전체가 어둡다
 *   write · today · time · adjust · check  동작 단계: 대상 옆 Guide Popover(Figma 525:228284), 번호 1~5(누르면 그 단계로),
 *     닫기(x) = 건너뛰기, 아래 버튼 줄 이전(Sub Action, onPrev) · 다음(Main Action, onNext). check의 다음은 시작하기.
 *     대상 둘레 Highlight(primary/normal 테두리, 대상 모서리). "밝게 보이는 곳"(holes)만 뚫고 나머지는 어둡다
 *   help   건너뛴 뒤: GNB 도움말(?) 옆에 Coach Mark(넛지) "여기서 다시 볼 수 있어요". 막 없음 (몇 초 뒤 지우는 것은 바깥이 한다)
 *   tab    처음으로 끝낸 뒤(마지막 시작하기) 한 번: GNB 패널 전환(컨트롤·인박스) 옆에 Coach Mark(넛지) "Tab 버튼으로 전환". 막 없음 (2026-12-16)
 *   Blocker  온보딩 동안(help·tab 빼고) 화면 전체의 투명한 막이 뒤 화면의 누르기·키보드를 막는다. 카드 버튼만 누를 수 있다.
 *     playing(자동 시연 중)이면 카드까지 막는다
 *
 * 대상은 화면의 `data-onboarding="…"` 속성으로 찾는다. 주인공 행은 `data-task-id`까지 맞춘다.
 *   대상의 자리를 재서 Coach Mark의 anchor와 Dim의 구멍으로 쓴다. 스크롤·창 크기 변화와 0.3초마다 다시 잰다(끌거나 목록이 바뀌어도 따라간다)
 *   대상이 아직 없으면 Coach Mark를 화면 아래 가운데에 화살표·테두리 없이 보여 준다
 *   대상이 다시 그려지느라 잠깐 사라져도(연속 두 번까지) 자리를 지켜 깜박이지 않는다
 *
 * Dim (레이어): 화면을 덮는 overlay/dimmer 막. 밝게 보이는 곳은 그 요소의 모양(radius 포함)대로 뚫린다.
 *   포인터를 받지 않아 막 위 어디를 눌러도 앱은 그대로 동작한다. 끄는 일정(DragOverlay)은 막보다 위에 그려진다.
 *   단계가 바뀌어도 막은 다시 그리지 않고 구멍만 옮긴다. 처음 나타날 때 opacity가 duration-inbox-filter 동안 오른다
 */
export type OnboardingStepId = "start" | "write" | "today" | "time" | "adjust" | "check" | "help" | "tab";
/** 막 없이 넛지(Coach Mark)만 띄우는 단계 */
const NUDGE_STEPS: readonly OnboardingStepId[] = ["help", "tab"];

/** 주인공 행의 selector */
const inboxRow = (id: string) => `[data-onboarding="inbox-row"][data-task-id="${id}"]`;
const todayRow = (id: string) => `[data-onboarding="today-row"][data-task-id="${id}"]`;
const timeblock = (id: string) => `[data-onboarding="timeblock"][data-task-id="${id}"]`;

type StepDef = {
  title: string;
  description?: string;
  /** 동작 단계 번호 (1부터). 없으면 번호를 보이지 않는다 */
  number?: number;
  /** 말풍선이 붙을 대상. 없으면 화면 가운데 카드 */
  anchor?: (taskId: string) => string;
  /** 어둡지 않게 뚫어 둘 곳. 없으면 화면 전체가 어둡다. dim=false면 막이 없다 */
  holes?: (taskId: string) => string[];
  dim: boolean;
  /** Main Action(다음·시작하기)을 옅게 칠해 눈에 띄게 (Guide Popover mainHighlight, 2026-12-16) */
  mainHighlight?: boolean;
  /** 대상 뒤로 빛이 번진다 (Glow 레이어, 체크 단계. 2026-12-15) */
  glow?: boolean;
  placement?: GuidePopoverPlacement;
  /** 제목이 길면 multi-line (Guide Popover Title) */
  titleLine?: GuidePopoverTitle;
  /** 버튼: skip · next 글자 (없으면 그 버튼을 보이지 않는다) */
  skip?: string;
  next?: string;
  /** 카드 모양 (시작 카드는 welcome) */
  variant?: GuidePopoverVariant;
  /** help·tab: 넛지(Coach Mark)의 꼬리 쪽 = 대상이 있는 쪽 */
  nudgeTail?: CoachMarkTailSide;
  /** help·tab: 넛지 글자 앞 아이콘 (Coach Mark Leading Icon. tab은 keyboard-01, 2026-12-16) */
  nudgeIcon?: IconName;
  /** 이전 버튼 글자 (주면 보인다) */
  prev?: string;
};

/** 동작 단계 수 (Coach Mark 숫자 1~5) */
export const ONBOARDING_ACTION_TOTAL = 5;

export const ONBOARDING_STEPS: Record<OnboardingStepId, StepDef> = {
  start: {
    // Figma 시작 카드 522:80754 (Coach Mark Variant=Welcome, 2026-12-15). Figma 글은 "알려드릴께요" → 맞춤법대로
    variant: "welcome",
    title: "환영합니다",
    description: "간단한 사용법을 알려드릴게요",
    dim: true,
    skip: "건너뛰기",
    next: "시작하기",
  },
  write: {
    // 2026-12-16 사용자 문구 (설명 뺌, 두 줄)
    title: "언제 할지 몰라도 떠오른 일은\n즉시 적고 Enter!",
    // 제목 글자는 모든 단계 Multi Line(Label 1/Bold 14px)으로 맞춘다. Single Line(Body 1/Bold 16px)은 다른 단계보다 커 보였다 (2026-12-16)
    titleLine: "multi-line",
    number: 1,
    // 입력칸(Task Input Field)만 밝게 (2026-12-15, 이전 입력 영역 전체)
    anchor: () => '[data-onboarding="input-field"]',
    holes: () => ['[data-onboarding="input-field"]'],
    dim: true,
    placement: "top",
    next: "다음",
    prev: "이전",
  },
  today: {
    // 2026-12-16 사용자 문구 (설명 뺌). 끄는 동작은 다음을 누르면 시연으로 보여 준다
    title: "입력 시 '/' 표시로\n제목과 설명을 나눌 수 있어요.",
    // 제목 글자는 모든 단계 Multi Line(Label 1/Bold 14px)으로 맞춘다. Single Line(Body 1/Bold 16px)은 다른 단계보다 커 보였다 (2026-12-16)
    titleLine: "multi-line",
    number: 2,
    anchor: inboxRow,
    holes: (id) => [inboxRow(id), '[data-onboarding="today-panel"]'],
    dim: true,
    // 놓을 투두리스트를 가리지 않게 행 아래에
    placement: "bottom",
    next: "다음",
    prev: "이전",
  },
  time: {
    // 2026-12-16 사용자 문구 (설명 뺌, 두 줄)
    title: "진행할 날짜에 할 일을 툭 놓아\n하루 일정을 짜요.",
    // 제목 글자는 모든 단계 Multi Line(Label 1/Bold 14px)으로 맞춘다. Single Line(Body 1/Bold 16px)은 다른 단계보다 커 보였다 (2026-12-16)
    titleLine: "multi-line",
    number: 3,
    anchor: todayRow,
    holes: (id) => [todayRow(id), '[data-onboarding="timeblock-panel"]'],
    dim: true,
    placement: "bottom",
    next: "다음",
    prev: "이전",
  },
  adjust: {
    // 2026-12-16 사용자 문구 (설명 뺌)
    title: "구체적으로 시간까지 정해 봐요.",
    // 제목 글자는 모든 단계 Multi Line(Label 1/Bold 14px)으로 맞춘다. Single Line(Body 1/Bold 16px)은 다른 단계보다 커 보였다 (2026-12-16)
    titleLine: "multi-line",
    number: 4,
    anchor: timeblock,
    holes: () => ['[data-onboarding="timeblock-panel"]'],
    dim: true,
    // 주인공 타임블록 왼쪽 (2026-12-16 사용자 결정, 이전 오른쪽)
    placement: "left",
    next: "다음",
    prev: "이전",
  },
  check: {
    // 2026-12-16 사용자 문구 (설명 뺌). 마지막 시작하기는 천천히 깜빡이는 강조(mainHighlight)
    title: "진행 중으로 표시하면\n다음 날도 계속 따라와요.",
    // 제목 글자는 모든 단계 Multi Line(Label 1/Bold 14px)으로 맞춘다. Single Line(Body 1/Bold 16px)은 다른 단계보다 커 보였다 (2026-12-16)
    titleLine: "multi-line",
    mainHighlight: true,
    number: 5,
    // 체크박스 상자(Status Toggle의 Box, radius/sm)를 가리킨다. 버튼 전체(위아래 여백 포함)를 재면 테두리가 둥근 막대가 된다
    anchor: (id) => `${todayRow(id)} [role="checkbox"] > span`,
    holes: (id) => [todayRow(id)],
    dim: true,
    glow: true,
    // 아래에 두면 행의 보조 문구(시간 · 설명)를 가린다. 왼쪽은 어두운 인박스 위
    placement: "left",
    next: "시작하기",
    prev: "이전",
  },
  help: {
    title: "여기서 다시 볼 수 있어요",
    anchor: () => '[data-onboarding="help"]',
    dim: false,
    // 넛지는 도움말(?) 오른쪽에, 꼬리는 왼쪽(대상 쪽)
    nudgeTail: "left",
  },
  tab: {
    title: "Tab 버튼으로 전환",
    anchor: () => '[data-onboarding="panel-switch"]',
    dim: false,
    // 넛지는 패널 전환(컨트롤·인박스) 오른쪽에, 꼬리는 왼쪽(대상 쪽)
    nudgeTail: "left",
    nudgeIcon: "keyboard-01",
  },
};

type OnboardingProps = {
  /** 지금 단계. null이면 아무것도 그리지 않는다 */
  step: OnboardingStepId | null;
  /** 주인공 일정 id. 단계 today·time·check가 이 일정을 가리킨다 */
  taskId?: string | null;
  /** 건너뛰기 (시작 카드, 온보딩 끝내기) */
  onSkip: () => void;
  /** 시작하기 · 다음 */
  onNext: () => void;
  /** 이전: 앞 단계로 돌아간다 */
  onPrev?: () => void;
  /** Coach Mark 숫자(1~5)를 눌렀을 때: 그 단계로 간다 */
  onSelectStep?: (step: OnboardingStepId) => void;
  /** 자동 시연 중: Coach Mark까지 막는다 (아니면 Coach Mark만 누를 수 있다) */
  playing?: boolean;
};

/** 대상이 사라져도 자리를 지키는 횟수 (매 프레임 재므로 약 0.3초) */
const MISS_LIMIT = 18;
/** 자동 시연이 끝나고 말풍선이 뜨기까지 (시연과 말풍선이 겹치지 않게, 2026-12-15) */
const MARK_DELAY_MS = 1000;

type Hole = Rect & { radius: number };
/** 잰 결과. 어느 단계·주인공의 것인지 같이 둬서, 단계가 바뀐 직후 이전 단계의 자리에 그리지 않는다 */
type Measured = { key: string; anchor: Rect | null; holes: Hole[] };

function rectOf(el: Element): Rect | null {
  const r = el.getBoundingClientRect();
  // 숨겨진 요소(크기 0)는 없는 것으로 본다
  if (r.width === 0 && r.height === 0) return null;
  return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
}

/**
 * 대상의 모서리. 행(Inbox Row·Today Row)처럼 감싼 요소에 모서리가 없으면 그 안을 꽉 채운 Task Item(인터랙션 모서리 radius/md)을 따른다
 * (2026-12-15: 구멍·Highlight가 Task Item 모서리와 어긋나 네모로 보이던 것)
 */
function radiusOf(el: Element): number {
  const own = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  if (own) return own;
  const box = el.getBoundingClientRect();
  const inner = el.querySelector("[data-interaction]");
  if (!inner) return 0;
  const r = inner.getBoundingClientRect();
  const fills = Math.abs(r.width - box.width) < 1 && Math.abs(r.height - box.height) < 1;
  return fills ? parseFloat(getComputedStyle(inner).borderTopLeftRadius) || 0 : 0;
}

function measureAnchor(selector: string | undefined): Rect | null {
  const el = selector ? document.querySelector(selector) : null;
  const rect = el && rectOf(el);
  // Highlight가 대상의 모서리를 따라가게 radius도 잰다 (행은 안의 Task Item 모서리). 모서리가 없으면 Highlight 기본 radius/lg 그대로
  const radius = el ? radiusOf(el) || undefined : undefined;
  return el && rect ? { ...rect, radius } : null;
}

function measureHoles(selectors: string[]): Hole[] {
  return selectors.flatMap((selector) => {
    const el = document.querySelector(selector);
    const rect = el && rectOf(el);
    if (!el || !rect) return [];
    return [{ ...rect, radius: radiusOf(el) }];
  });
}

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height && a.radius === b.radius);
const sameHoles = (a: Hole[], b: Hole[]) => a.length === b.length && a.every((h, i) => sameRect(h, b[i]) && h.radius === b[i].radius);

export function Onboarding({ step, taskId = null, onSkip, onNext, onPrev, onSelectStep, playing = false }: OnboardingProps) {
  const [measured, setMeasured] = useState<Measured | null>(null);
  const def = step ? ONBOARDING_STEPS[step] : null;
  const id = taskId ?? "";
  const anchorSelector = def?.anchor?.(id);
  const holeSelectors = def?.holes?.(id).join("\n") ?? "";
  const key = `${step}:${id}`;
  // 카드 밖을 누른 횟수 (그 단계에서만 센다. 단계가 바뀌면 0이라 새 카드가 나타나자마자 반짝이지 않는다)
  const [blocked, setBlocked] = useState({ key: "", count: 0 });
  const nudge = blocked.key === key ? blocked.count : 0;
  // 자동 시연 중에는 말풍선을 숨기고, 끝나면 MARK_DELAY_MS 뒤에 띄운다
  const [prevPlaying, setPrevPlaying] = useState(playing);
  const [held, setHeld] = useState(false);
  if (playing !== prevPlaying) {
    setPrevPlaying(playing);
    if (playing) setHeld(true);
  }
  useEffect(() => {
    if (playing || !held) return;
    const timer = window.setTimeout(() => setHeld(false), MARK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, held]);

  useLayoutEffect(() => {
    if (!step) return;
    let misses = 0;
    const update = () => {
      const anchor = measureAnchor(anchorSelector);
      const holes = holeSelectors ? measureHoles(holeSelectors.split("\n")) : [];
      misses = anchor || !anchorSelector ? 0 : misses + 1;
      setMeasured((prev) => {
        const same = prev?.key === key;
        // 대상이 잠깐 사라진 동안은 직전 자리를 지킨다
        if (!anchor && anchorSelector && same && prev.anchor && misses <= MISS_LIMIT) return prev;
        if (same && sameRect(prev.anchor, anchor) && sameHoles(prev.holes, holes)) return prev;
        return { key, anchor, holes };
      });
    };
    // 그리기 전에 한 번 재서 단계가 바뀔 때 빈 화면이 끼지 않게 한다
    update();
    // 그 뒤로는 매 프레임 잰다. 입력창이 펼쳐지는 것처럼 대상이 움직이는 동안 구멍·테두리가 따라가야 끊기지 않는다
    // (2026-12-16, 이전 0.3초 간격은 입력창이 다 펼쳐진 뒤에 구멍이 한 번에 튀었다). 값이 같으면 다시 그리지 않는다
    let frame = requestAnimationFrame(function tick() {
      update();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [step, key, anchorSelector, holeSelectors]);

  // 서버에서는 그리지 않는다
  if (!def || !step || typeof document === "undefined") return null;
  const ready = measured?.key === key;
  const toStepId = (n: number) => (Object.keys(ONBOARDING_STEPS) as OnboardingStepId[]).find((k) => ONBOARDING_STEPS[k].number === n);
  // 카드 하나: anchor를 주면 대상 옆, 안 주면 제자리
  const renderCard = (anchor?: Rect) => (
    <GuidePopover
      key={step}
      variant={def.variant}
      heading={def.title}
      title={def.titleLine}
      description={def.description}
      step={def.number}
      total={def.number ? ONBOARDING_ACTION_TOTAL : undefined}
      onSelectStep={
        onSelectStep &&
        ((n: number) => {
          const id = toStepId(n);
          if (id) onSelectStep(id);
        })
      }
      placement={anchor ? def.placement : undefined}
      anchor={anchor}
      // 동작 단계의 닫기(x) = 건너뛰기 (시작 카드는 건너뛰기 버튼이 따로 있다)
      onClose={def.number ? onSkip : undefined}
      subAction={def.variant === "welcome" ? def.skip : def.prev}
      onSubAction={def.variant === "welcome" ? onSkip : onPrev}
      mainAction={def.next}
      onMainAction={onNext}
      mainHighlight={def.mainHighlight}
      nudge={nudge}
    />
  );

  let mark = null;
  const lit = !playing && !held && ready && measured.anchor && def.number ? measured.anchor : null;
  // Highlight: 대상 둘레 primary/normal 테두리 (대상 모서리를 따른다). 카드와 같이 나타난다. Glow 단계는 바깥으로 빛이 번진다
  const highlight = lit
    ? createPortal(
        <span
          aria-hidden
          className={cn(
            "pointer-events-none fixed z-40 animate-panel-enter border border-primary-normal",
            !lit.radius && "rounded-lg",
            def.glow && "shadow-coach-mark-glow",
          )}
          style={{ left: lit.x, top: lit.y, width: lit.width, height: lit.height, borderRadius: lit.radius || undefined }}
        />,
        document.body,
      )
    : null;
  if (playing || held) {
    // 시연 중이거나 시연이 막 끝났다
  } else if (NUDGE_STEPS.includes(step)) {
    // 건너뛴 뒤: 도움말(?) 옆 넛지. 처음 끝낸 뒤: 패널 전환 옆 넛지
    mark = ready && measured.anchor ? <CoachMark key={step} label={def.title} leadingIcon={def.nudgeIcon} tailSide={def.nudgeTail} anchor={measured.anchor} /> : null;
  } else if (ready && measured.anchor) {
    mark = renderCard(measured.anchor);
  } else if (ready || !anchorSelector) {
    // 가운데 카드(시작·끝), 또는 대상이 아직 없을 때(화면 아래 가운데). 둘레는 포인터를 받지 않아 뒤 화면을 그대로 조작한다
    mark = createPortal(
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 z-40 flex justify-center",
          anchorSelector ? "bottom-xl" : "inset-y-0 items-center",
        )}
      >
        {renderCard()}
      </div>,
      document.body,
    );
  }

  return (
    <>
      {def.dim && <Dim holes={ready ? measured.holes : []} />}
      {highlight}
      {mark}
      {/* 온보딩 동안 뒤 화면은 누를 수 없다(2026-12-15). help·tab(끝난 뒤 넛지)은 막지 않는다 */}
      {!NUDGE_STEPS.includes(step) && <Blocker playing={playing} onBlocked={() => setBlocked((b) => ({ key, count: b.key === key ? b.count + 1 : 1 }))} />}
    </>
  );
}

/** Dim: 화면을 덮는 막. 구멍 자리만 뚫는다. 단계가 바뀌어도 같은 요소로 남아 다시 나타나지 않는다 */
function Dim({ holes }: { holes: Hole[] }) {
  // useId의 ":"는 url(#…) 안에서 깨질 수 있어 뺀다
  const maskId = `onboarding-dim${useId().replace(/:/g, "")}`;
  const [shown, setShown] = useState(false);
  // 처음 그린 다음 프레임에 보이게 해서 opacity가 0에서 오른다
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return createPortal(
    <svg
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-30 size-full transition-opacity duration-inbox-filter",
        shown ? "opacity-100" : "opacity-0",
      )}
    >
      <defs>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill="white" />
          {holes.map((h, i) => (
            <rect key={i} x={h.x} y={h.y} width={h.width} height={h.height} rx={h.radius} fill="black" />
          ))}
        </mask>
      </defs>
      <rect width="100%" height="100%" className="fill-overlay-dimmer" mask={`url(#${maskId})`} />
    </svg>,
    document.body,
  );
}

/**
 * Blocker: 온보딩 동안 화면 전체를 덮는 투명한 막. 뒤 화면의 누르기·끌기·키보드를 막는다 (2026-12-15).
 * 평소에는 Coach Mark 아래(z-30)에 있어 Coach Mark 버튼만 누를 수 있고, 자동 시연 중(playing)에는 Coach Mark 위(z-50)로 올라 모두 막는다
 */
function Blocker({ playing, onBlocked }: { playing: boolean; onBlocked: () => void }) {
  useEffect(() => {
    const block = (event: KeyboardEvent) => {
      // 시연 중이 아니면 Coach Mark 안의 키(Tab·Enter·Space로 버튼 누르기)는 둔다
      const target = event.target instanceof Element ? event.target : null;
      if (!playing && target?.closest('[role="dialog"]')) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", block, true);
    window.addEventListener("keyup", block, true);
    return () => {
      window.removeEventListener("keydown", block, true);
      window.removeEventListener("keyup", block, true);
    };
  }, [playing]);
  return createPortal(
    <div
      aria-hidden
      className={cn("fixed inset-0", playing ? "z-50 cursor-wait" : "z-30")}
      onPointerDown={(event) => {
        event.preventDefault();
        // 카드 밖을 누르면 카드의 다음(시작하기)이 한 번 반짝여 누를 곳을 알려 준다 (시연 중에는 아님, 2026-12-16)
        if (!playing) onBlocked();
      }}
      onContextMenu={(event) => event.preventDefault()}
    />,
    document.body,
  );
}
