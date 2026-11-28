"use client";

import type { InputHTMLAttributes, KeyboardEvent, Ref } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./ui/Icon";
import { IconButton } from "./ui/IconButton";

/**
 * Task Input (Figma: Task Input, 84:37764)
 * 인박스 하단 빠른 입력창.
 * variant 속성 (PRD 6장): State = Expanded | Collapsed
 *   Collapsed: 한 줄 (+ · 입력 · 보내기)
 *   Expanded: 입력 줄 아래에 +, 시계, 별 버튼과 보내기 버튼
 * +, 시계 버튼이 하는 일은 아직 정하지 않았다 (PRD 5장). 지금은 onClick만 받는다.
 */
export type TaskInputState = "expanded" | "collapsed";

type TaskInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onSubmit" | "size"> & {
  state?: TaskInputState;
  value: string;
  onValueChange: (value: string) => void;
  /** Enter 또는 보내기 버튼 */
  onSubmit: () => void;
  onAddClick?: () => void;
  onTimeClick?: () => void;
  onFavoriteClick?: () => void;
  inputRef?: Ref<HTMLInputElement>;
};

export function TaskInput({
  state = "collapsed",
  value,
  onValueChange,
  onSubmit,
  onAddClick,
  onTimeClick,
  onFavoriteClick,
  inputRef,
  placeholder = "마음껏 쏟아내세요",
  className,
  onKeyDown,
  ...rest
}: TaskInputProps) {
  const expanded = state === "expanded";

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // 한글 조합 중 Enter는 무시한다
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit();
    }
  };

  const input = (
    <input
      ref={inputRef}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      aria-label="일정 입력"
      className={cn(
        "h-list-label min-w-0 flex-1 truncate bg-transparent outline-none",
        "typo-body-2-medium text-label-normal",
        "placeholder:typo-body-2-regular placeholder:text-label-assistive",
      )}
      {...rest}
    />
  );

  const submit = (
    <IconButton
      variant="floated"
      label="추가"
      icon={<Icon name="arrow-up" />}
      onClick={onSubmit}
    />
  );

  const addButton = (
    <IconButton
      variant="assistive"
      label="더하기"
      icon={<Icon name="plus" />}
      className="opacity-[var(--opacity-61)]"
      onClick={onAddClick}
    />
  );

  if (!expanded) {
    return (
      <div className={cn("w-full px-xs py-task-input-outer-y", className)}>
        <div className="relative flex w-full items-center gap-xs rounded-task-input bg-fill-disable py-2xs pl-md pr-2xs shadow-task-input">
          {addButton}
          {input}
          {submit}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex w-full flex-col rounded-task-input bg-fill-disable py-xs pl-md pr-xs shadow-task-input",
        className,
      )}
    >
      <div className="flex w-full items-start py-hairline">{input}</div>
      <div className="flex w-full items-end justify-between">
        <div className="flex items-center gap-sm pb-2xs">
          {addButton}
          <IconButton
            variant="assistive"
            label="시간"
            icon={<Icon name="clock" />}
            className="opacity-[var(--opacity-61)]"
            onClick={onTimeClick}
          />
          <IconButton
            variant="assistive"
            label="중요 표시"
            icon={<Icon name="star-line" className="text-label-alternative" />}
            onClick={onFavoriteClick}
          />
        </div>
        {submit}
      </div>
    </div>
  );
}
