"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { TaskStatus } from "@/types/task";
import { Checkbox, type CheckboxState } from "./ui/Checkbox";
import { Icon, IconImage } from "./ui/Icon";
import { IconButton } from "./ui/IconButton";
import { ListCell } from "./ui/ListCell";

/**
 * Task Item (Figma: Task Item, 16:28898)
 * 일정 한 건. 인박스·투데이·타임블록에서 같은 컴포넌트를 type만 바꿔 쓴다.
 * variant 속성 (PRD 6장):
 *   Type = Inbox | Today | Timeblock
 *   Status = Not Started | In Progress | Completed  → DB 값 not_started | in_progress | completed
 *   Interaction = Default | Hover | Pressed | Focused
 * 컴포넌트 속성: name(title), Time(caption), Favorite, Edge
 */
export type TaskItemType = "inbox" | "today" | "timeblock";
export type TaskItemInteraction = "default" | "hover" | "pressed" | "focused";

type TaskItemProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  type: TaskItemType;
  status?: TaskStatus;
  /**
   * 상태를 강제로 보여줄 때만 쓴다 (미리보기, 드래그 중 표시 등).
   * 기본값 default면 실제 마우스·포커스 상태를 따른다.
   */
  interaction?: TaskItemInteraction;
  title: ReactNode;
  /** today: "시간 · 설명", timeblock: "05:30–08:00" */
  caption?: ReactNode;
  favorite?: boolean;
  /** 타임블록 아래쪽 가장자리 선 (Figma Edge) */
  edge?: boolean;
  /** 카테고리 색 토큰. 예: "var(--denotives-violet)" */
  color?: string;
  /** 체크박스를 눌렀을 때. 다음 상태는 부모가 정한다 (PRD 5장 "구현 전에 정할 것"). */
  onStatusClick?: () => void;
  onFavoriteToggle?: () => void;
};

const CHECKBOX_STATE: Record<TaskStatus, CheckboxState> = {
  not_started: "unchecked",
  in_progress: "in-progress",
  completed: "checked",
};

export function TaskItem(props: TaskItemProps) {
  return props.type === "timeblock" ? <TimeblockItem {...props} /> : <ListItem {...props} />;
}

/** Type = Inbox | Today: 리스트 행 */
function ListItem({
  type,
  status = "not_started",
  interaction = "default",
  title,
  caption,
  favorite = false,
  color = "var(--primary-normal)",
  onStatusClick,
  onFavoriteToggle,
  edge: _edge,
  className,
  ...rest
}: TaskItemProps) {
  void _edge;
  const completed = status === "completed";
  const forced = interaction !== "default";

  // hover·focus 때 나오는 배경 (fill-alternative 52% + Shadow/Large)

  // 더보기·별 버튼은 Hover에서만 보인다 (Figma Focused에는 없음)
  const hoverOnly =
    interaction === "hover"
      ? "flex"
      : forced
        ? "hidden"
        : "hidden group-hover/task:flex";

  return (
    <div
      data-interaction={interaction}
      className={cn("group/task relative flex w-full items-start rounded-md pr-xs", className)}
      {...rest}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-md bg-fill-alternative shadow-large",
          "opacity-0 group-hover/task:opacity-[var(--opacity-52)] group-focus-within/task:opacity-[var(--opacity-52)]",
          forced && "opacity-[var(--opacity-52)]",
        )}
      />
      <ListCell
        interactive={false}
        className="flex-1"
        label={title}
        caption={type === "today" ? caption : undefined}
        labelClassName={completed ? "typo-label-1-regular text-label-alternative line-through" : undefined}
        leadingContent={
          type === "today" ? (
            <Checkbox
              label="상태 바꾸기"
              state={CHECKBOX_STATE[status]}
              color={color}
              onClick={onStatusClick}
            />
          ) : undefined
        }
        trailingContent={
          <div className={cn("items-center gap-xs pl-xs", hoverOnly)}>
            <IconButton
              variant="assistive"
              label="더보기"
              icon={<Icon name="hover-trailing" className="text-label-normal" />}
              className="opacity-[var(--opacity-28)]"
            />
            {!favorite && (
              <IconButton
                variant="assistive"
                label="중요 표시"
                icon={<Icon name="star-line" className="text-label-alternative" />}
                onClick={onFavoriteToggle}
              />
            )}
          </div>
        }
      />
      {favorite && (
        <div className="relative flex shrink-0 pt-favorite-top">
          <IconButton
            variant="assistive"
            label="중요 표시 해제"
            icon={<Icon name="star" className="text-denotives-yellow" />}
            onClick={onFavoriteToggle}
          />
        </div>
      )}
    </div>
  );
}

/** Type = Timeblock: 시간표 위 블록 */
function TimeblockItem({
  status = "not_started",
  interaction = "default",
  title,
  caption,
  favorite = false,
  edge = false,
  color = "var(--primary-normal)",
  type: _type,
  onStatusClick: _onStatusClick,
  onFavoriteToggle: _onFavoriteToggle,
  className,
  style,
  ...rest
}: TaskItemProps) {
  void _type;
  void _onStatusClick;
  void _onFavoriteToggle;
  const completed = status === "completed";

  return (
    <div
      data-interaction={interaction}
      style={{ ...style, ["--task-color" as string]: color }}
      className={cn(
        "interaction relative flex h-full items-start overflow-clip rounded-sm bg-background-normal px-timeblock-x py-timeblock-y",
        "[--interaction-radius:var(--radius-sm)]",
        completed && "opacity-[var(--opacity-52)]",
        className,
      )}
      {...rest}
    >
      {/* 카테고리 색 배경 22% + 왼쪽 2px 막대 */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[var(--task-color)] opacity-[var(--opacity-22)]"
      />
      <span aria-hidden className="absolute inset-y-0 left-0 w-timeblock-bar bg-[var(--task-color)]" />

      <div className="relative flex h-full min-w-0 flex-1 flex-col">
        <p
          className={cn(
            "w-full break-words typo-caption-1-tabular-regular",
            completed ? "text-label-alternative" : "text-label-normal",
          )}
        >
          {title}
        </p>
        <div className="flex w-full items-center gap-3xs">
          {favorite && <Icon name="star-fill-sm" className="size-icon-2xs text-denotives-yellow" />}
          {caption && (
            <p className="whitespace-nowrap typo-caption-1-tabular-regular text-label-alternative">
              {caption}
            </p>
          )}
          {status === "in_progress" && <Icon name="etc-fill" className="size-icon-2xs text-label-assistive" />}
        </div>
      </div>

      {/* 오른쪽 아래 빛 번짐 (완료 상태에는 없음) */}
      {!completed && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[var(--space-timeblock-glow-bottom)] right-[var(--space-timeblock-glow-right)] size-timeblock-glow"
        >
          <IconImage
            name="timeblock-glow"
            className="absolute inset-[-256.67%] max-w-none opacity-[var(--opacity-52)]"
          />
        </span>
      )}

      {edge && (
        <span
          aria-hidden
          className="absolute inset-x-[var(--space-timeblock-edge-x)] bottom-0 h-hairline"
        >
          <Icon name="timeblock-edge" className="size-full text-label-normal" />
        </span>
      )}
    </div>
  );
}
