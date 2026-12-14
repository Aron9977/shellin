"use client";

import { useContext, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { InListCellContext } from "./ListCell";

/**
 * Status Toggle (Figma: Status Toggle, 7:25112, 이전 이름 Resource/Check box, 2026-12-08)
 * 진행중이 있는 글자 없는 네모 체크박스(일정 상태). Task Item, List Cell의 Leading Content에서 쓴다. 완료·미완료만 있는 체크박스는 Checkbox(Checkbox Item 리소스, GNB 필터·설정 카테고리).
 * variant 속성: Size = Small | Medium, State = Unchecked | Checked | In Progress, Tight = True | False, Disable = True | False
 *
 *                Small            Medium
 *   Box          16               18            라운드 radius/sm
 *   아이콘        14               16            Check / Dot_Horizontal, static/white
 *   Tight=True   위아래 space/3xs  위아래 space/3, 좌우 space/1
 *   Tight=False  사방 space/3xs    사방 space/3
 *   Unchecked: 테두리 1.5 line/normal
 *   Checked: Color Chip(primary/normal, color로 바꿀 수 있음) + Check
 *     체크는 공용 Icon/Normal/Check가 아니라 체크박스 안에 따로 그린 더 두꺼운 모양 → 아이콘 checkbox-check
 *   In Progress: Color Chip(Checked와 같은 color) 52% + Dot_Horizontal (Figma: Medium·Tight=False만 74%)
 *   color는 일정의 카테고리 색이다. 투데이 행과 GNB 카테고리 필터가 같은 카테고리 색을 쓴다
 *   Disable: 전체 43%, 인터랙션 없음
 *   Read Only (코드 전용, 2026-12-10) → readOnly: 누를 수 없는 표시. 모양은 같고 버튼이 아니라 그림으로 그린다(인터랙션 없음).
 *     다른 버튼 안에 넣을 때 쓴다 (Select의 고른 값 왼쪽, Menu 항목 왼쪽: Task Detail의 상태)
 *   Interaction: 원(radius/full), Tight면 위아래 4·좌우 6, 아니면 사방 4 바깥까지, Figma 프레임 50% → --interaction-weight 0.5
 *     List Cell 안(Leading Content)에 있으면 셀의 인터랙션 레이어만 쓰고 체크박스 자체 레이어는 없다
 *   Complete Effect (코드 전용, 2026-12-14) → completeEffect: State가 다른 값에서 Checked로 바뀌는 순간(처음 그릴 때는 아님)
 *     Box 가운데에서 fill/alternative 원(44, --size-status-complete-ring)이 바깥으로 퍼지며 사라진다
 *     원은 화면 맨 위(document.body)에 띄워 그린다: 행·목록이 overflow-clip이라 그 안에 그리면 잘려 보이지 않았다 (2026-12-15)
 *     (animate-status-complete: scale 0.3 → 1, opacity 1 → 0, --duration-status-complete · --ease-status-complete)
 *     원은 Box 뒤에 그리고 누르는 것을 막지 않는다. 끝나면 지운다. 진행중·미완료로 바뀔 때, Read Only·Disable에서는 재생하지 않는다
 *     움직임 줄이기(prefers-reduced-motion)에서는 그리지 않는다
 *     원이 Box보다 사방 14(Small)·13(Medium) 크다. 쓰는 곳에서 이만큼 안쪽에 overflow로 자르는 조상이 있으면 원이 잘린다
 */
export type StatusToggleState = "unchecked" | "checked" | "in-progress";
export type StatusToggleSize = "small" | "medium";

type StatusToggleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role" | "aria-checked"> & {
  size?: StatusToggleSize;
  state?: StatusToggleState;
  tight?: boolean;
  disable?: boolean;
  /** 누를 수 없는 표시로 그린다 (버튼 안에 넣을 때). 모양은 같다 */
  readOnly?: boolean;
  /** Checked로 바뀌는 순간 원이 퍼지는 완료 효과. 기본 true. false면 효과 없이 바뀐다 */
  completeEffect?: boolean;
  /** Checked·In Progress의 채움 색 (카테고리 색). 시맨틱 컬러 변수를 넘긴다. 예: "var(--denotives-violet)" */
  color?: string;
  /** 스크린리더용 이름 */
  ariaLabel: string;
};

const PADDING = {
  small: { tight: "py-3xs", loose: "p-3xs" },
  medium: { tight: "px-1 py-3", loose: "p-3" },
} as const;

export function StatusToggle({
  size = "small",
  state = "unchecked",
  tight = true,
  disable = false,
  readOnly = false,
  completeEffect = true,
  color = "var(--primary-normal)",
  ariaLabel,
  className,
  style,
  type = "button",
  ...rest
}: StatusToggleProps) {
  const small = size === "small";
  const inListCell = useContext(InListCellContext);
  const iconSize = small ? 14 : 16;
  // 완료 효과: state가 다른 값에서 checked로 바뀐 렌더에서 켠다 (처음 그릴 때는 prevState와 같아 켜지지 않는다).
  // 다시 완료하면 처음부터 재생되도록 횟수를 key로 쓴다
  const [prevState, setPrevState] = useState(state);
  const [completeRing, setCompleteRing] = useState({ playing: false, count: 0 });
  if (prevState !== state) {
    setPrevState(state);
    const play = state === "checked" && completeEffect && !readOnly && !disable;
    if (play || completeRing.playing) setCompleteRing({ playing: play, count: completeRing.count + (play ? 1 : 0) });
  }
  const showCompleteRing = completeRing.playing && state === "checked" && completeEffect && !readOnly && !disable;
  // 원을 띄울 자리: Box 가운데의 화면 좌표. 재생이 시작될 때 한 번 잰다
  const boxRef = useRef<HTMLSpanElement>(null);
  const [ringAt, setRingAt] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    if (!showCompleteRing) return;
    const r = boxRef.current?.getBoundingClientRect();
    if (r) setRingAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }, [showCompleteRing, completeRing.count]);
  const progressOpacity = !small && !tight ? "opacity-[var(--opacity-74)]" : "opacity-[var(--opacity-52)]";
  const box = (
    <span
      ref={boxRef}
      className={cn(
        "relative flex items-center justify-center rounded-sm",
        small ? "size-checkbox-sm" : "size-checkbox-md",
        state === "unchecked" && "border-checkbox border-line-normal",
        state === "checked" && "bg-[var(--checkbox-color)]",
      )}
    >
      {state === "in-progress" && <span className={cn("absolute inset-0 rounded-sm bg-[var(--checkbox-color)]", progressOpacity)} />}
      {state === "checked" && <Icon name="checkbox-check" size={iconSize} className="relative text-static-white" />}
      {state === "in-progress" && <Icon name="dot-horizontal" size={iconSize} className="relative text-static-white" />}
    </span>
  );
  if (readOnly) {
    return (
      <span
        role="img"
        aria-label={ariaLabel}
        style={{ ...style, ["--checkbox-color" as string]: color }}
        className={cn(
          "inline-flex shrink-0 items-center justify-center",
          PADDING[size][tight ? "tight" : "loose"],
          disable && "opacity-[var(--opacity-43)]",
          className,
        )}
      >
        {box}
      </span>
    );
  }
  return (
    <button
      type={type}
      role="checkbox"
      aria-checked={state === "checked" ? true : state === "in-progress" ? "mixed" : false}
      aria-label={ariaLabel}
      disabled={disable}
      style={{ ...style, ["--checkbox-color" as string]: color }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        PADDING[size][tight ? "tight" : "loose"],
        disable && "opacity-[var(--opacity-43)]",
        !disable &&
          !inListCell &&
          cn(
              "interaction [--interaction-radius:var(--radius-full)] [--interaction-weight:0.5]",
              tight
                ? "[--interaction-inset:calc(-1*var(--space-2xs))_calc(-1*(var(--space-2xs)+var(--space-3xs)))]"
                : "[--interaction-inset:calc(-1*var(--space-2xs))]",
            ),
        className,
      )}
      {...rest}
    >
      {/* 완료 효과의 원: 행에 잘리지 않게 body에 띄운다. Box 가운데에 맞춘다 */}
      {showCompleteRing &&
        ringAt &&
        createPortal(
          <span
            key={completeRing.count}
            aria-hidden
            onAnimationEnd={() => setCompleteRing((ring) => ({ ...ring, playing: false }))}
            style={{ left: ringAt.x, top: ringAt.y }}
            className="pointer-events-none fixed z-40 size-[var(--size-status-complete-ring)] -translate-1/2 animate-status-complete rounded-full bg-fill-alternative motion-reduce:hidden"
          />,
          document.body,
        )}
      {box}
    </button>
  );
}
