import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";
import { NumberButton } from "./ui/NumberButton";

/**
 * Month Cell (2026-12-09, Figma에 아직 없음 → 코드 먼저) — Month Grid의 리소스
 * 월 뷰의 날짜 한 칸: 날짜 숫자(Number Button) 아래에 그 날 일정(Task Item Type=Month)이 쌓인다
 * variant 속성 → props: Variant(Default, Drop Target) → variant, Active → active, Selected → selected, Disable → disable
 *   안쪽 space/2xs, 간격 space/3xs, 넘치는 내용은 자른다
 *   Date: Number Button. Active=오늘(회색 칸), Selected=투데이 날짜(파란 칸 + 빛 번짐), Disable=다른 달(흐린 글자).
 *     미니 캘린더와 같은 규칙: 오늘·투데이 날짜는 다른 달이어도 흐리게 하지 않는다
 *   Selected=True: 칸 배경 fill/alternative
 *   Variant=Drop Target: 일정을 끌어 이 칸 위에 올렸을 때. 안쪽 1px 테두리 line/strong. 선은 칸의 라운드를 따라간다
 *     (칸 자체는 각지고, 바깥 모서리에 놓인 칸만 Month Grid가 className으로 라운드를 준다)
 *   슬롯(children): Task Item Type=Month, 넘치면 "+n"
 * 칸 사이 선은 Month Grid가 그린다 (className). 놓을 자리 연결(ref)도 Month Grid가 한다.
 */
export type MonthCellVariant = "default" | "drop-target";

type MonthCellProps = {
  ref?: Ref<HTMLDivElement>;
  /** 날짜 숫자 */
  label: ReactNode;
  variant?: MonthCellVariant;
  /** 오늘 */
  active?: boolean;
  /** 투데이 날짜 */
  selected?: boolean;
  /** 다른 달 날짜 */
  disable?: boolean;
  /** 날짜 숫자나 칸의 빈 곳을 눌렀을 때 (일정을 누른 것은 아니다) */
  onSelect?: () => void;
  /** 슬롯: Task Item Type=Month, "+n" */
  children?: ReactNode;
  /** 놓는 자리만 (칸 사이 선, 바깥 모서리 칸의 라운드) */
  className?: string;
};

export function MonthCell({
  ref,
  label,
  variant = "default",
  active = false,
  selected = false,
  disable = false,
  onSelect,
  children,
  className,
}: MonthCellProps) {
  return (
    <div
      ref={ref}
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect?.();
      }}
      className={cn(
        "relative flex min-h-0 cursor-pointer flex-col gap-3xs overflow-clip p-2xs",
        selected && "bg-fill-alternative",
        variant === "drop-target" && "outline-1 -outline-offset-1 outline-line-strong outline-solid",
        className,
      )}
    >
      <NumberButton
        selected={selected}
        active={active}
        disable={disable && !selected && !active}
        aria-current={active ? "date" : undefined}
        onClick={onSelect}
        className="self-start"
      >
        {label}
      </NumberButton>
      {children}
    </div>
  );
}
