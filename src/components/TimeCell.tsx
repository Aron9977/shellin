import type { KeyboardEvent, MouseEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * Time Cell (Figma: Time Cell, 16:33253)
 * 시간표의 1시간 칸. 15분 단위 Quarter Slot 4개로 나뉜다.
 * variant 속성 (PRD 6장): State = Default | Highlighted | Guide
 * 컴포넌트 속성: Weekend (주말 칸은 fill-alternative 16%를 덮는다)
 *   Guide: 테두리가 진해지고 15분 구분선이 보인다 (드래그 중 놓을 위치 안내)
 *   Highlighted: Figma에서는 주말 배경이 한 겹 더 덮인다
 */
export type TimeCellState = "default" | "highlighted" | "guide";

type TimeCellProps = {
  state?: TimeCellState;
  weekend?: boolean;
  /** "all-day"면 종일 행 높이(32px)로 그린다 */
  size?: "hour" | "all-day";
  /**
   * 테두리를 그릴 변. Figma 테두리는 가운데 정렬 0.5px라 이웃 칸과 한 줄을 나눠 쓴다.
   *   all: 네 변 (칸 하나만 볼 때, 기본)
   *   end: 오른쪽·아래만 (시간표처럼 칸을 이어 붙일 때 두 줄로 겹치지 않게)
   *   none: 없음 (Figma All day의 Time Cell)
   */
  edges?: "all" | "end" | "none";
  /** Figma Interaction/Normal: 칸 전체에 hover 5%·pressed 12% (label/normal) */
  interactive?: boolean;
  /** 칸을 눌렀을 때 (2026-12-10: 시간표에서 그 시각에 일정 추가). 주면 버튼처럼 Enter·Space로도 누른다 */
  onClick?: (event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) => void;
  /** 스크린리더용 이름 (누를 수 있는 칸) */
  ariaLabel?: string;
};

const EDGES = {
  all: "border-[length:var(--size-timecell-border)]",
  end: "border-r-[length:var(--size-timecell-border)] border-b-[length:var(--size-timecell-border)]",
  none: "",
} as const;

const QUARTERS = [0, 1, 2, 3] as const;

export function TimeCell({
  state = "default",
  weekend = false,
  size = "hour",
  edges = "all",
  interactive = false,
  onClick,
  ariaLabel,
}: TimeCellProps) {
  const guide = state === "guide";

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={
        onClick &&
        ((e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          onClick(e);
        })
      }
      className={cn(
        "relative flex w-full flex-col border-solid outline-none",
        onClick && "cursor-pointer",
        // Guide는 놓을 자리라 이어 붙인 칸에서도 네 변을 다 그린다
        EDGES[guide ? "all" : edges],
        interactive && "interaction",
        size === "hour" ? "h-hour" : "h-control-md",
        guide ? "border-line-strong" : "border-timecell-border",
      )}
    >
      {size === "hour" &&
        QUARTERS.map((quarter) => (
          <div
            key={quarter}
            data-quarter={quarter}
            className={cn(
              "min-h-0 w-full flex-1",
              guide &&
                "border-b-[length:var(--size-timecell-guide)] border-solid border-line-alternative opacity-[var(--opacity-35)]",
            )}
          />
        ))}
      {!guide && weekend && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-fill-alternative opacity-[var(--opacity-16)]"
        />
      )}
      {state === "highlighted" && weekend && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-fill-alternative opacity-[var(--opacity-16)]"
        />
      )}
    </div>
  );
}
