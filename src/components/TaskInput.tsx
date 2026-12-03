"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";
import { FavoriteButton } from "./ui/FavoriteButton";
import { IconButton } from "./ui/IconButton";
import { ScrollBar } from "./ui/ScrollBar";

/**
 * Task Input (Figma: Task Input, 84:37764)
 * 인박스 하단 빠른 입력창.
 * variant 속성 (PRD 6장): State = Expanded | Collapsed
 *   입력에 포커스가 있거나 값이 있으면 Expanded, 아니면 Collapsed. state를 주면 그 상태로 고정한다(스토리용).
 *
 * Figma 값 (두 State를 한 구조로 그리고, 바뀌는 값만 애니메이션한다 → 아래에서 위로 늘어나고 줄어든다)
 *                 Collapsed                         Expanded
 *   바깥 여백      위아래 space/10, 좌우 space/xs     없음
 *   Field 높이     40 = xs + 입력 24 + xs            84 = sm + 입력 24 + xs(글과 버튼 사이) + 버튼 32 + xs
 *                                                   글이 길면 줄을 바꿔 입력 높이만큼 위로 늘어난다 (입력 24 → 48 → …)
 *                                                   최대 18줄(MAX_LINES)까지 늘어나고, 그보다 길면 입력 안에서 스크롤한다
 *   입력           위 xs, 왼쪽 + 버튼 다음, 오른쪽 보내기 앞   위 sm, 왼쪽 md, 오른쪽 sm (Figma는 위 xs·오른쪽 xs, 2026-12-02 요청으로 바꿈)
 *   + (·시계·별)   왼쪽 md, 세로 가운데 (시계·별 숨김)     왼쪽 md, 아래 xs+2xs (간격 space/sm)
 *   보내기         오른쪽·아래 2xs                    오른쪽·아래 xs
 *   공통: 배경 fill/disable, 라운드 24, 그림자 Shadow/Xlarge + 안쪽 그림자
 *   속도와 곡선: --duration-task-input, --ease-task-input
 * +, 시계 버튼이 하는 일은 아직 정하지 않았다 (PRD 5장). 지금은 onClick만 받는다.
 * Figma 빛 번짐 레이어
 *   Shadow: Background 뒤 타원(inverse/label, 흐림). Collapsed는 위쪽 가운데 52%, Expanded는 아래쪽으로 넓게 97%
 *   Highlight: 보내기 버튼 가운데 청록 타원 35%(흐림). Expanded는 버튼 뒤, Collapsed는 버튼 위 (Figma 레이어 순서)
 *   Background > Ellipse 10: Collapsed에만 있는 배경 안쪽 빛(#d9d9d9 35%, 흐림). Expanded가 되면 사라진다
 *   Gradient: Field 모양으로 잘린 맨 위 레이어, 양 끝 원 2개(fill/alternative 88%, 흐림). Collapsed에만 보이고 Expanded에서는 사라진다
 *   값은 component-values.css (--blur-task-input-*, --size-task-input-*, --color-task-input-highlight)
 */
export type TaskInputState = "expanded" | "collapsed";

type TaskInputProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onSubmit"> & {
  /** 고정할 State. 없으면 포커스·값으로 정한다 */
  state?: TaskInputState;
  value: string;
  onValueChange: (value: string) => void;
  /** Enter 또는 보내기 버튼 */
  onSubmit: () => void;
  onAddClick?: () => void;
  onTimeClick?: () => void;
  /** 별(Favorite Button): 켜고 적으면 새 일정에 중요 표시를 한다. 주지 않으면 버튼이 스스로 상태를 기억한다 */
  favorite?: boolean;
  onFavoriteChange?: (favorite: boolean) => void;
  inputRef?: Ref<HTMLTextAreaElement>;
};

/** 입력창이 늘어나는 최대 줄 수. 넘으면 입력 안에서 스크롤한다 */
const MAX_LINES = 18;

/** 스크롤을 멈춘 뒤 스크롤 바를 숨기기까지 (ms) — GNB·투데이·타임블록과 같다 */
const SCROLLBAR_HIDE_DELAY = 800;

/** 모든 위치·크기 전환에 같은 속도와 곡선을 쓴다 */
const MOTION = "duration-[var(--duration-task-input)] ease-[var(--ease-task-input)] motion-reduce:transition-none";

export function TaskInput({
  state: stateProp,
  value,
  onValueChange,
  onSubmit,
  onAddClick,
  onTimeClick,
  favorite,
  onFavoriteChange,
  inputRef,
  placeholder = "마음껏 쏟아내세요",
  className,
  onKeyDown,
  ...rest
}: TaskInputProps) {
  const [focused, setFocused] = useState(false);
  const ownInputRef = useRef<HTMLTextAreaElement | null>(null);
  const expanded = stateProp ? stateProp === "expanded" : focused || value.length > 0;

  // 글 높이: 줄이 넘치면 줄을 바꿔(wrap) 세로로 늘어난다. 내용 높이를 재서 입력과 Field 높이에 쓴다
  const [textHeight, setTextHeight] = useState<number | null>(null);
  const [overflowing, setOverflowing] = useState(false);
  // 18줄을 넘어 안에서 스크롤할 때: 오른쪽 끝에 Scroll Bar (스크롤하는 동안만 61%, 다른 목록과 같다)
  const [scroll, setScroll] = useState({ percent: 100, position: 0 });
  const [scrolling, setScrolling] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  const handleScroll = () => {
    const el = ownInputRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScroll({
      percent: el.scrollHeight ? (el.clientHeight / el.scrollHeight) * 100 : 100,
      position: max > 0 ? (el.scrollTop / max) * 100 : 0,
    });
    setScrolling(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setScrolling(false), SCROLLBAR_HIDE_DELAY);
  };
  useLayoutEffect(() => {
    const el = ownInputRef.current;
    if (!el) return;
    const fit = () => {
      // 잠깐 auto로 두고 내용 높이를 잰 뒤 원래 높이로 돌려 둔다
      const current = el.style.height;
      el.style.height = "auto";
      const content = el.scrollHeight;
      el.style.height = current;
      // MAX_LINES줄까지만 늘어나고, 그보다 길면 그 높이에서 멈추고 안에서 스크롤한다
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || content;
      const max = lineHeight * MAX_LINES;
      const next = Math.min(content, max);
      setTextHeight((prev) => (prev === next ? prev : next));
      setOverflowing(content > max + 1);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, expanded]);
  // 한 줄(24px)보다 작아지지 않는다
  const textSize = textHeight ? `max(var(--size-list-label-min), ${textHeight}px)` : "var(--size-list-label-min)";

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    // 한글 조합 중 Enter는 무시한다
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit();
    }
  };

  // 안쪽 버튼으로 포커스가 옮겨가도 Expanded를 유지한다
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };

  // 버튼이 아닌 빈 곳을 눌러도 입력으로 포커스한다.
  // 글(textarea) 위를 누른 것은 그대로 둔다: 막으면 드래그로 글을 고르거나 복사할 수 없다
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, input, textarea")) return;
    event.preventDefault();
    ownInputRef.current?.focus();
  };

  const setInputRef = (node: HTMLTextAreaElement | null) => {
    ownInputRef.current = node;
    if (typeof inputRef === "function") inputRef(node);
    else if (inputRef) inputRef.current = node;
  };

  return (
    <div
      data-state={expanded ? "expanded" : "collapsed"}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      className={cn(
        "group w-full transition-[padding]",
        MOTION,
        "px-xs py-10 data-[state=expanded]:p-0",
        className,
      )}
    >
      {/* Field */}
      <div
        onMouseDown={focusInput}
        className={cn(
          // Field: 바깥 그림자 Shadow/Xlarge만. 배경은 아래 Background 레이어가 그린다
          "relative w-full cursor-text rounded-task-input shadow-xlarge transition-[height]",
          MOTION,
          "h-[calc(var(--space-xs)*2+var(--size-list-label-min))]",
          // Expanded: 위 space/sm + 글 + 글과 버튼 사이 space/xs + 버튼 줄 + 아래 space/xs
          "group-data-[state=expanded]:h-[calc(var(--space-sm)+var(--task-input-text-h)+var(--space-xs)+var(--size-control-md)+var(--space-xs))]",
        )}
        style={{ ["--task-input-text-h" as string]: textSize }}
      >
        {/* Figma 레이어 순서 (아래 → 위): Shadow → Background(+Ellipse 10) → Text → Highlight → Trailing Content → Gradient */}

        {/* Shadow: 맨 아래. Figma처럼 Field에 잘리지 않아 흐린 빛이 입력창 밖으로 번진다 (안쪽은 Background가 가린다) */}
        <span aria-hidden className="pointer-events-none absolute inset-0">
          <span
            className={cn(
            "absolute rounded-full bg-inverse-label blur-[var(--blur-task-input-shadow)]",
            "transition-[left,top,width,height,opacity]",
            MOTION,
            "top-0 left-[26.1%] h-[65%] w-[43.6%] opacity-[var(--opacity-52)]",
            "group-data-[state=expanded]:top-[25%] group-data-[state=expanded]:left-[7.4%] group-data-[state=expanded]:h-[75%] group-data-[state=expanded]:w-[80.9%] group-data-[state=expanded]:opacity-[var(--opacity-97)]",
            )}
          />
        </span>

        {/* Background: fill/disable + 안쪽 그림자. 안의 Ellipse 10은 배경 모양으로 잘리고 Collapsed에만 보인다 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-clip rounded-task-input bg-fill-disable shadow-task-input-inner"
        >
          <span
            className={cn(
              "absolute top-[42.5%] left-[50.5%] -translate-1/2 rounded-full",
              "h-[var(--size-task-input-ellipse-h)] w-[var(--size-task-input-ellipse-w)]",
              "bg-[var(--color-task-input-ellipse)] blur-[var(--blur-task-input-ellipse)]",
              "transition-opacity",
              MOTION,
              "opacity-[var(--opacity-35)] group-data-[state=expanded]:opacity-0",
            )}
          />
        </span>

        {/* Resource/Text: 입력. 넘치면 줄을 바꿔 아래로 늘어난다 (Enter는 줄바꿈이 아니라 추가) */}
        <textarea
          ref={setInputRef}
          rows={1}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          placeholder={placeholder}
          aria-label="일정 입력"
          style={{ height: textSize }}
          className={cn(
            "absolute top-xs min-w-0 resize-none break-words bg-transparent outline-none transition-[left,right,top] [scrollbar-width:none]",
            overflowing ? "overflow-y-auto" : "overflow-hidden",
            MOTION,
            "left-[calc(var(--space-md)+var(--size-icon-md)+var(--space-xs))] right-[calc(var(--space-2xs)+var(--size-control-md)+var(--space-xs))]",
            // Expanded: 왼쪽 space/md, 오른쪽 space/sm, 위 space/sm (요청으로 Figma xs에서 바꿈)
            "group-data-[state=expanded]:top-sm group-data-[state=expanded]:left-md group-data-[state=expanded]:right-sm",
            "typo-body-2-medium text-label-normal",
            "placeholder:typo-body-2-regular placeholder:text-label-assistive",
          )}
          {...rest}
        />

        {/* Scroll Bar: 글이 18줄을 넘어 안에서 스크롤할 때만, Field 오른쪽 끝에서 글 높이만큼 */}
        {overflowing && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-sm right-0 transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
              scrolling ? "opacity-[var(--opacity-61)]" : "opacity-0",
            )}
            style={{ height: textSize }}
          >
            <ScrollBar percent={scroll.percent} position={scroll.position} />
          </div>
        )}

        {/* Trailing Content / wrapper: +, 시계, 별. Collapsed에서는 +만 보인다 */}
        <div
          className={cn(
            "absolute left-md flex items-center gap-sm transition-[bottom]",
            MOTION,
            "bottom-[calc((var(--space-xs)*2+var(--size-list-label-min)-var(--size-icon-md))/2)]",
            "group-data-[state=expanded]:bottom-[calc(var(--space-xs)+var(--space-2xs))]",
          )}
        >
          <IconButton
            variant="assistive"
            label="더하기"
            icon="plus"
            className="opacity-[var(--opacity-61)]"
            onClick={onAddClick}
          />
          <div
            className={cn(
              "flex items-center gap-sm transition-[opacity,visibility]",
              MOTION,
              "invisible opacity-0 group-data-[state=expanded]:visible group-data-[state=expanded]:opacity-100",
            )}
          >
            <IconButton
              variant="assistive"
              label="시간"
              icon="clock"
              className="opacity-[var(--opacity-61)]"
              onClick={onTimeClick}
            />
            <FavoriteButton active={favorite} onActiveChange={onFavoriteChange} />
          </div>
        </div>

        {/* 보내기 (Icon Button Floated) + Highlight */}
        <div
          className={cn(
            "absolute isolate right-2xs bottom-2xs transition-[right,bottom]",
            MOTION,
            "group-data-[state=expanded]:right-xs group-data-[state=expanded]:bottom-xs",
          )}
        >
          <IconButton variant="floated" label="추가" icon="arrow-up" onClick={onSubmit} />
          {/* Highlight: 버튼 가운데. Collapsed는 버튼 위, Expanded는 버튼 뒤 */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 left-1/2 size-[var(--size-task-input-highlight)] -translate-1/2 rounded-full",
              "bg-[var(--color-task-input-highlight)] opacity-[var(--opacity-35)] blur-[var(--blur-task-input-highlight)]",
              "z-10 group-data-[state=expanded]:-z-10",
            )}
          />
        </div>

        {/* Gradient: Field 모양으로 잘린 맨 위 레이어 (누르는 것은 막지 않는다). Collapsed에만 보이고 Expanded가 되면 사라진다 */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 z-20 overflow-clip rounded-task-input transition-opacity",
            MOTION,
            "group-data-[state=expanded]:opacity-0",
          )}
        >
          {[
            // Ellipse 6: 왼쪽 끝
            "left-0 top-1/2",
            // Ellipse 5: 오른쪽 끝
            "left-[99.6%] top-[51%] group-data-[state=expanded]:left-[97.7%] group-data-[state=expanded]:top-[43%]",
          ].map((position) => (
            <span
              key={position}
              className={cn(
                "absolute -translate-1/2 rounded-full bg-fill-alternative opacity-[var(--opacity-88)] blur-[var(--blur-task-input-gradient)]",
                "transition-[left,top,width,height]",
                MOTION,
                "size-[var(--size-task-input-gradient-collapsed)] group-data-[state=expanded]:size-[var(--size-task-input-gradient-expanded)]",
                position,
              )}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
