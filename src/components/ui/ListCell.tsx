import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * List Cell (Figma: List Cell, 7:20369)
 * 리스트 한 줄. Leading/Trailing 자리에 체크박스, 아이콘 버튼 등을 넣는다.
 * 인터랙션: Interaction/Light (Normal 값 × 0.75), 좌우 space/sm 안쪽, 라운드 radius/md\n * 글자: 제목 Label 1/Medium, 보조 문구 Caption 1/Tabular - Regular
 */
type ListCellProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  label: ReactNode;
  /** 제목 아래 보조 문구. 예: "09:30–11:00 · 홈 시안 2종 정리" */
  caption?: ReactNode;
  leadingContent?: ReactNode;
  trailingContent?: ReactNode;
  /** 제목 글자 스타일 덮어쓰기 (완료 일정의 취소선 등) */
  labelClassName?: string;
  /** false면 자체 hover/pressed 레이어를 끈다. 부모가 상태 표시를 맡을 때 쓴다. */
  interactive?: boolean;
  /** Figma "Vertical Align". Top: 일정 행(제목·보조 문구), Center: GNB 컨트롤의 한 줄 메뉴·필터 */
  verticalAlign?: "top" | "center";
  /** Figma "┗ Chevron" — Trailing Content 오른쪽 꺾쇠(8×16, label/assistive, 왼쪽 space/6) */
  chevron?: boolean;
};

export function ListCell({
  label,
  caption,
  leadingContent,
  trailingContent,
  labelClassName,
  interactive = true,
  chevron = false,
  verticalAlign = "top",
  className,
  ...rest
}: ListCellProps) {
  return (
    <div
      className={cn(
        "relative flex w-full min-w-0 gap-xs rounded-md px-xs py-2xs",
        verticalAlign === "center" ? "items-center" : "items-start",
        interactive && "interaction [--interaction-inset:0_var(--space-sm)] [--interaction-weight:0.75]",
        className,
      )}
      {...rest}
    >
      <div className={cn("flex min-w-0 flex-1 gap-6", verticalAlign === "center" ? "items-center" : "items-start")}>
        {leadingContent && (
          <div className={cn("flex shrink-0", verticalAlign === "center" ? "items-center" : "items-start pt-2xs")}>
            {leadingContent}
          </div>
        )}
        <div className="flex min-w-0 flex-1 items-center">
          <div className="flex min-w-0 flex-1 flex-col overflow-clip">
            <div className="flex min-h-list-label w-full items-center gap-xs">
              <p
                className={cn(
                  "min-w-0 flex-1 break-words",
                  // 덮어쓰는 클래스가 있으면 기본 글자 스타일·색을 빼서 충돌을 막는다 (Label 1/Medium)
                  labelClassName ?? "typo-label-1-medium text-label-normal",
                )}
              >
                {label}
              </p>
            </div>
            {caption && (
              <p className="w-full pb-2xs typo-caption-1-tabular-regular text-label-alternative">
                {caption}
              </p>
            )}
          </div>
          {(trailingContent || chevron) && (
            <div className="flex shrink-0 items-center justify-end">
              {trailingContent}
              {chevron && (
                <span className="flex items-center py-2xs pl-6 text-label-assistive">
                  <Icon name="chevron-right" className="w-chevron" />
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
