import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Toast (Figma: Toast, 359:80756)
 * 작업 결과를 잠깐 알려 주는 짧은 메시지. 예: "저장됨"
 * variant 속성 → props: Variant = Toast → variant, Line = Single | Multi → line
 * Figma 레이어
 *   바깥: 너비 320 (최소 320, 최대 480)
 *   Resource: inverse/background, 라운드 radius/sm, 그림자 Shadow/Large, 좌우 space/md, 간격 space/sm
 *     위아래 Single space/xs · Multi space/sm
 *   글자: Label 2/Medium, inverse/label, 가운데 정렬. Single은 한 줄 말줄임, Multi는 줄바꿈
 * Trailing Content (2026-12-06, Figma에 아직 없음 → PRD 6장, 코드 먼저): 오른쪽 버튼 자리. 예: 일정 삭제 뒤 "취소"(되돌리기)
 *   주면 글자는 왼쪽 정렬, 버튼은 오른쪽(사이 space/sm). 버튼은 ToastAction(Label 2/Bold inverse/label, 인터랙션 inverse/label)
 */
export type ToastVariant = "toast";
export type ToastLine = "single" | "multi";

type ToastProps = {
  variant?: ToastVariant;
  line?: ToastLine;
  children: ReactNode;
  /** Figma에 아직 없음(코드 먼저): 오른쪽 버튼. 주면 글자는 왼쪽 정렬 */
  trailingContent?: ReactNode;
  className?: string;
};

export function Toast({ variant: _variant, line = "single", children, trailingContent, className }: ToastProps) {
  void _variant;
  const multi = line === "multi";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex w-[var(--size-toast-min-w)] max-w-[var(--size-toast-max-w)] min-w-[var(--size-toast-min-w)] items-start",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 items-center justify-center gap-sm rounded-sm bg-inverse-background px-md shadow-large",
          multi ? "py-sm" : "py-xs",
        )}
      >
        <p
          className={cn(
            "min-w-0 flex-1 typo-label-2-medium text-inverse-label",
            trailingContent ? "text-left" : "text-center",
            multi ? "break-words whitespace-pre-line" : "truncate",
          )}
        >
          {children}
        </p>
        {trailingContent && <div className="flex shrink-0 items-center">{trailingContent}</div>}
      </div>
    </div>
  );
}

/** Toast 오른쪽 버튼 (Trailing Content). 글자 Label 2/Bold inverse/label, 인터랙션은 글자 둘레 radius/sm */
export function ToastAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="interaction -my-2xs rounded-sm px-2xs py-2xs typo-label-2-bold whitespace-nowrap text-inverse-label [--interaction-color:var(--inverse-label)]"
    >
      {children}
    </button>
  );
}
