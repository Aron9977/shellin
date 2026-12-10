"use client";

import { useContext, type ButtonHTMLAttributes } from "react";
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
  const progressOpacity = !small && !tight ? "opacity-[var(--opacity-74)]" : "opacity-[var(--opacity-52)]";
  const box = (
    <span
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
      {box}
    </button>
  );
}
