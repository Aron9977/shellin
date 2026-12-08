import { createContext, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * List Cell (Figma: List Cell, 7:20369)
 * 리스트 한 줄. Leading/Trailing 자리에 체크박스, 아이콘 버튼 등을 넣는다.
 * 인터랙션: Interaction/Light (Normal 값 × 0.75), 셀 전체(Wrapper와 같은 크기), 라운드 radius/md\n * 글자: 제목 Label 1/Medium, 보조 문구 Caption 1/Tabular - Regular
 *
 * Figma variant 속성 → props (2026-12-08)
 * - Vertical Padding: Container 위아래 None 0 · 4px space/2xs · 8px space/xs · 12px space/sm · 16px space/md.
 *   None에는 Interaction 레이어가 없다.
 * - Fill Width: False = 인터랙션 레이어가 글자 영역보다 좌우로 넓다 (Figma 12, 코드는 기존 화면 그대로 space/xs 안쪽 여백).
 *   True = Container 좌우 space/sm, 인터랙션 레이어는 좌우 space/sm 안쪽(글자 영역과 같은 너비)
 * - Text Ellipsis: True면 제목·보조 문구를 한 줄로 자르고 말줄임(…)
 * - Selected: 제목 primary/normal, Trailing Content 자리에 체크(Icon/Normal/Check 24, 왼쪽 space/xs)
 * - Disable: Container opacity/43, 제목 label/alternative, 인터랙션 꺼짐
 */
/** List Cell 안에 들어간 보조 컴포넌트가 알 수 있게 한다. 예: Status Toggle은 자기 인터랙션 레이어를 끈다 */
export const InListCellContext = createContext(false);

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
  /** Figma "Vertical Padding". 기본 4px (Home에서 쓰는 값) */
  verticalPadding?: ListCellVerticalPadding;
  /** Figma "Fill Width" */
  fillWidth?: boolean;
  /** Figma "Text Ellipsis" */
  textEllipsis?: boolean;
  /** Figma "Selected" */
  selected?: boolean;
  /** Figma "Disable" */
  disable?: boolean;
};

export type ListCellVerticalPadding = "none" | "4px" | "8px" | "12px" | "16px";

const PADDING_CLASS: Record<ListCellVerticalPadding, string> = {
  none: "py-0",
  "4px": "py-2xs",
  "8px": "py-xs",
  "12px": "py-sm",
  "16px": "py-md",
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
  verticalPadding = "4px",
  fillWidth = false,
  textEllipsis = false,
  selected = false,
  disable = false,
  className,
  ...rest
}: ListCellProps) {
  // Vertical Padding=None에는 Interaction 레이어가 없다 (Figma)
  const hasInteraction = interactive && verticalPadding !== "none";
  const showTrailing = Boolean(trailingContent || chevron);
  return (
    <div
      aria-disabled={disable || undefined}
      className={cn(
        "relative flex w-full min-w-0 gap-xs rounded-md",
        fillWidth ? "px-sm" : "px-xs",
        PADDING_CLASS[verticalPadding],
        verticalAlign === "center" ? "items-center" : "items-start",
        hasInteraction && "interaction [--interaction-weight:0.75]",
        // Fill Width=True: 인터랙션 레이어는 좌우 space/sm 안쪽 (Figma Interaction 프레임 px space/sm)
        hasInteraction && fillWidth && "[--interaction-inset:0_var(--space-sm)]",
        className,
      )}
      {...rest}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 gap-6",
          verticalAlign === "center" ? "items-center" : "items-start",
          // Disable: Container opacity/43 (인터랙션 레이어 바깥)
          disable && "opacity-[var(--opacity-43)]",
        )}
      >
        {leadingContent && (
          // Leading Content/Icon > Wrapper: 오른쪽 space/3xs. 셀 간격 space/6과 합쳐 체크박스와 제목 사이 8 (Figma)
          // Top 정렬이면 위 space/3xs → 체크박스(위아래 2 포함 20)가 제목 글자 줄(20)과 같은 높이에 온다
          <div className={cn("flex shrink-0 pr-3xs", verticalAlign === "center" ? "items-center" : "items-start pt-3xs")}>
            <InListCellContext.Provider value={true}>{leadingContent}</InListCellContext.Provider>
          </div>
        )}
        <div className="flex min-w-0 flex-1 items-center">
          <div className="flex min-w-0 flex-1 flex-col overflow-clip">
            <div className="flex min-h-list-label w-full items-center gap-xs">
              <p
                className={cn(
                  "min-w-0 flex-1",
                  textEllipsis ? "truncate" : "break-words",
                  // 덮어쓰는 클래스가 있으면 기본 글자 스타일·색을 빼서 충돌을 막는다 (Label 1/Medium)
                  labelClassName ??
                    cn(
                      "typo-label-1-medium",
                      disable ? "text-label-alternative" : selected ? "text-primary-normal" : "text-label-normal",
                    ),
                )}
              >
                {label}
              </p>
            </div>
            {caption && (
              <p
                className={cn(
                  "w-full pb-2xs typo-caption-1-tabular-regular text-label-alternative",
                  textEllipsis && "truncate",
                )}
              >
                {caption}
              </p>
            )}
          </div>
          {selected ? (
            // Selected: Trailing Content 자리에 체크 (Figma Checkbox > Icon/Normal/Check 24, 왼쪽 space/xs)
            <span className="flex shrink-0 flex-col items-end pl-xs text-primary-normal">
              <Icon name="check" size={24} />
            </span>
          ) : showTrailing && (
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
