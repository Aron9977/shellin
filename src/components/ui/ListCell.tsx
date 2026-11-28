import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * List Cell (Figma: List Cell, 7:20369)
 * 리스트 한 줄. Leading/Trailing 자리에 체크박스, 아이콘 버튼 등을 넣는다.
 * 글자: 제목 Label 1/Medium, 보조 문구 Caption 1/Tabular - Regular
 */
type ListCellProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  label: ReactNode;
  /** 제목 아래 보조 문구. 예: "09:30–11:00 · 홈 시안 2종 정리" */
  caption?: ReactNode;
  leadingContent?: ReactNode;
  trailingContent?: ReactNode;
  /** 제목 글자 스타일 덮어쓰기 (완료 일정의 취소선 등) */
  labelClassName?: string;
};

export function ListCell({
  label,
  caption,
  leadingContent,
  trailingContent,
  labelClassName,
  className,
  ...rest
}: ListCellProps) {
  return (
    <div
      className={cn(
        "interaction flex w-full min-w-0 items-start gap-xs rounded-md px-xs py-2xs",
        "[--interaction-inset:0_var(--space-sm)]",
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-1 items-start gap-list-cell-gap">
        {leadingContent && (
          <div className="flex shrink-0 items-start pt-2xs">{leadingContent}</div>
        )}
        <div className="flex min-w-0 flex-1 items-center">
          <div className="flex min-w-0 flex-1 flex-col overflow-clip">
            <div className="flex min-h-list-label w-full items-center gap-xs">
              <p
                className={cn(
                  "min-w-0 flex-1 break-words typo-label1 font-medium text-label-normal",
                  labelClassName,
                )}
              >
                {label}
              </p>
            </div>
            {caption && (
              <p className="w-full pb-2xs typo-caption1 font-normal text-label-alternative">
                {caption}
              </p>
            )}
          </div>
          {trailingContent && (
            <div className="flex shrink-0 items-start justify-end">{trailingContent}</div>
          )}
        </div>
      </div>
    </div>
  );
}
