"use client";

import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { TaskStatus } from "@/types/task";
import { StatusToggle, type StatusToggleState } from "./ui/StatusToggle";
import { Checkbox } from "./ui/Checkbox";
import { Icon } from "./ui/Icon";
import { ColorSwatch } from "./ui/ColorSwatch";
import { FavoriteToggle } from "./ui/FavoriteToggle";
import { IconButton } from "./ui/IconButton";
import { ListCell } from "./ui/ListCell";

/**
 * Task Item (Figma: Task Item, 16:28898)
 * 일정 한 건. 인박스·투데이·타임블록·월 뷰에서 같은 컴포넌트를 type만 바꿔 쓴다.
 * 구조 (Type=Inbox, Today): Task Item > List Cell(Leading Content = Status Toggle, Type=Today만)
 *   + Trailing Content [Icon Button(Assistive, 더보기)][Favorite Toggle]
 *   행 전체의 호버·포커스 배경은 Task Item이 그린다. 그래서 안의 List Cell은 인터랙션 레이어를 끈다(interactive={false})
 * 구조 (Type=Timeblock): Task Item > 카테고리 색 블록 + 제목 + Icon(별 star-fill, 진행중 etc-fill). 버튼은 없다
 * 구조 (Type=Month, 2026-12-09, Figma에 아직 없음 → 코드 먼저): 월 뷰 날짜 칸(Month Cell) 안의 한 줄.
 *   너비는 놓인 곳이 정한다: 혼자 두면 글자 길이만큼(Hug), Month Cell 안에서는 칸 너비를 채우고(Fill) 제목이 말줄임(Truncate)된다.
 *   카테고리 색(Color Swatch Small) + 시작 시각(caption) + 제목. 높이 --size-month-chip-h, 라운드·인터랙션 레이어 radius/md. 버튼은 없다
 * variant 속성 (PRD 6장):
 *   Type = Inbox | Today | Timeblock | Month
 *   Status = Not Started | In Progress | Completed  → DB 값 not_started | in_progress | completed
 *     Type=Inbox에는 Status가 없다(체크박스가 없는 행). status를 넘겨도 모양이 바뀌지 않는다 (2026-12-08)
 *   Interaction = Default | Hover | Pressed | Focused
 * 컴포넌트 속성: name(title), Time(caption), Favorite, Edge
 */
export type TaskItemType = "inbox" | "today" | "timeblock" | "month";
export type TaskItemInteraction = "default" | "hover" | "pressed" | "focused";

type TaskItemProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "onSelect"> & {
  type: TaskItemType;
  status?: TaskStatus;
  /**
   * 상태를 강제로 보여줄 때만 쓴다 (미리보기, 드래그 중 표시 등).
   * 기본값 default면 실제 마우스·포커스 상태를 따른다.
   */
  interaction?: TaskItemInteraction;
  title: ReactNode;
  /** today: "시간 · 설명", timeblock: "05:30–08:00", month: 시작 시각 "07:30" (시간이 없으면 주지 않는다) */
  caption?: ReactNode;
  favorite?: boolean;
  /** 별 버튼을 보일지 (기본 True). False면 별 자리를 비운다: 현황 목록 "중요 일정"처럼 목록 전체가 중요 일정일 때 (2026-12-10, type="today"만) */
  showFavorite?: boolean;
  /**
   * Selectable = True | False (2026-12-14, type="inbox"). True면 List Cell의 Leading Content에 Checkbox가 보이고 더보기 버튼은 숨는다.
   * 인박스 선택 모드(여러 일정을 골라 한 번에 삭제)의 행
   */
  selectable?: boolean;
  /** Selected = True | False: Selectable일 때 Checkbox의 State (True = Checked) */
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  /** 타임블록 아래쪽 가장자리 선 (Figma Edge) */
  edge?: boolean;
  /** 카테고리 색 토큰. 예: "var(--denotives-violet)" */
  color?: string;
  /** 체크박스를 눌렀을 때. 다음 상태는 부모가 정한다 (PRD 5장 "구현 전에 정할 것"). */
  onStatusClick?: () => void;
  /** 별을 눌렀을 때 (다음 값). Task Input의 onFavoriteChange와 같은 이름 */
  onFavoriteChange?: (favorite: boolean) => void;
};

const CHECKBOX_STATE: Record<TaskStatus, StatusToggleState> = {
  not_started: "unchecked",
  in_progress: "in-progress",
  completed: "checked",
};

export function TaskItem(props: TaskItemProps) {
  if (props.type === "month") return <MonthItem {...props} />;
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
  showFavorite = true,
  selectable = false,
  selected = false,
  onSelect,
  color = "var(--primary-normal)",
  onStatusClick,
  onFavoriteChange,
  edge: _edge,
  className,
  ...rest
}: TaskItemProps) {
  void _edge;
  // 인박스 행은 Status가 없다: 완료 모양(취소선)을 그리지 않는다
  const completed = type !== "inbox" && status === "completed";
  const forced = interaction !== "default";

  // 더보기는 Hover에서만 보인다 (Figma Focused에는 없음)
  const hoverOnly =
    interaction === "hover"
      ? "flex"
      : forced
        ? "hidden"
        : "hidden group-hover/task:flex";

  // Pressed (Figma 58:98246): 드래그 중 손에 들린 모양. fill/normal 배경 + 배경 흐림 + Shadow/Xlarge, 전체 74%
  const pressed = interaction === "pressed";

  return (
    <div
      data-interaction={interaction}
      className={cn(
        "group/task relative flex w-full items-start rounded-md pr-xs",
        pressed &&
          "bg-fill-normal shadow-xlarge opacity-[var(--opacity-74)] backdrop-blur-[var(--blur-task-item-pressed)]",
        className,
      )}
      {...rest}
    >
      {/* hover·focus 때 나오는 배경 (fill-alternative 52% + Shadow/Large) */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-md bg-fill-alternative shadow-large",
          "opacity-0 group-hover/task:opacity-[var(--opacity-52)] group-focus-within/task:opacity-[var(--opacity-52)]",
          forced && !pressed && "opacity-[var(--opacity-52)]",
          pressed && "hidden",
        )}
      />
      <ListCell
        interactive={false}
        className="min-w-0 flex-1"
        // 제목과 설명은 각각 세 줄까지만 보이고, 넘치면 끝을 …으로 줄인다 (인박스·투데이)
        label={<span className="line-clamp-3">{title}</span>}
        caption={caption && <span className="line-clamp-3">{caption}</span>}
        labelClassName={completed ? "typo-label-1-regular text-label-alternative line-through" : undefined}
        leadingContent={
          // 체크박스에는 따로 호버 표시를 두지 않는다. 행 배경 호버만 쓴다 (2026-12-09 결정).
          // List Cell 안의 Status Toggle은 자기 인터랙션 레이어를 끈다(InListCellContext)
          type === "today" ? (
            <StatusToggle
              ariaLabel="상태 바꾸기"
              state={CHECKBOX_STATE[status]}
              color={color}
              onClick={onStatusClick}
            />
          ) : selectable ? (
            <Checkbox
              ariaLabel="일정 선택"
              state={selected ? "checked" : "unchecked"}
              onClick={() => onSelect?.(!selected)}
            />
          ) : undefined
        }
      />
      {/*
        Trailing Content: [더보기][별]. Figma처럼 별은 호버 전후 모두 같은 자리(행 오른쪽 끝에서 space/xs)에 있고,
        더보기는 호버 때만 별 왼쪽에 space/xs 간격으로 나타난다. 그래서 별을 켜고 꺼도 위치가 바뀌지 않는다.
        별은 중요 표시면 항상, 아니면 호버 때만 보인다.
      */}
      <div className="relative flex shrink-0 items-center gap-xs pt-favorite-top">
        {/* 보이기·숨기기는 감싼 요소에 건다 (버튼의 inline-flex와 hidden이 부딪히지 않게) */}
        <span className={selectable ? "hidden" : hoverOnly}>
          <IconButton
            variant="assistive"
            ariaLabel="더보기"
            icon="dot-horizontal"
            iconClassName="text-label-normal"
            opacity={28}
            // 연결 코드(lib/task-actions)가 이 표시로 더보기 버튼을 찾는다. 스크린리더 이름을 바꿔도 메뉴가 뜬다
            data-task-more=""
          />
        </span>
        {showFavorite && (
          <span className={favorite ? "flex" : hoverOnly}>
            <FavoriteToggle active={favorite} onActiveChange={onFavoriteChange} />
          </span>
        )}
      </div>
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
  onFavoriteChange: _onFavoriteChange,
  className,
  style,
  selectable: _selectable,
  selected: _selected,
  onSelect: _onSelect,
  ...rest
}: TaskItemProps) {
  void _selectable;
  void _selected;
  void _onSelect;
  void _type;
  void _onStatusClick;
  void _onFavoriteChange;
  const completed = status === "completed";

  // 제목은 블록 높이에 들어가는 줄 수까지만 보이고, 넘치면 끝을 …으로 줄인다
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const [titleLines, setTitleLines] = useState(1);
  // 제목 한 줄과 시간 줄이 다 들어가지 않을 만큼 짧은 블록이면 시간 줄은 숨긴다 (반쯤 잘려 보이지 않게)
  const [showMeta, setShowMeta] = useState(true);
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const titleEl = titleRef.current;
    if (!body || !titleEl) return;
    const fit = () => {
      const lineHeight = parseFloat(getComputedStyle(titleEl).lineHeight) || 16;
      const metaHeight = metaRef.current?.offsetHeight ?? 0;
      const fitsMeta = body.clientHeight >= lineHeight + metaHeight;
      setShowMeta(fitsMeta);
      setTitleLines(Math.max(1, Math.floor((body.clientHeight - (fitsMeta ? metaHeight : 0)) / lineHeight)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(body);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-interaction={interaction}
      style={{ ...style, ["--task-color" as string]: color }}
      className={cn(
        "interaction relative flex h-full items-start overflow-clip rounded-sm bg-background-normal px-10 py-6",
        "[--interaction-radius:var(--radius-sm)]",
        // Pressed (Figma 16:39799): 드래그 중 손에 들린 블록. Shadow/Xlarge + 배경 흐림, 전체 61%
        interaction === "pressed"
          ? "shadow-xlarge opacity-[var(--opacity-61)] backdrop-blur-[var(--blur-task-item-pressed)]"
          : completed && "opacity-[var(--opacity-52)]",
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

      <div ref={bodyRef} className="relative flex h-full min-w-0 flex-1 flex-col overflow-clip">
        <p
          ref={titleRef}
          className={cn(
            "w-full shrink-0 overflow-clip break-words text-ellipsis typo-caption-1-tabular-regular [display:-webkit-box] [-webkit-box-orient:vertical]",
            // 완료한 일정은 투데이처럼 제목에 취소선
            completed ? "text-label-alternative line-through" : "text-label-normal",
          )}
          style={{ WebkitLineClamp: titleLines }}
        >
          {title}
        </p>
        <div ref={metaRef} className={cn("flex w-full min-w-0 items-center gap-3xs", !showMeta && "invisible")}>
          {favorite && <Icon name="star-fill" size={12} className="text-denotives-yellow" />}
          {caption && (
            <p className="min-w-0 truncate typo-caption-1-tabular-regular text-label-alternative">
              {caption}
            </p>
          )}
          {status === "in_progress" && <Icon name="etc-fill" size={12} className="text-label-assistive" />}
        </div>
      </div>

      {/* 오른쪽 아래 빛 번짐 (완료 상태에는 없음) */}
      {!completed && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[var(--space-timeblock-glow-bottom)] right-[var(--space-timeblock-glow-right)] size-timeblock-glow"
        >
          {/* 빛 번짐 이미지 (아이콘 아님, public/assets) */}
          {/* eslint-disable-next-line @next/next/no-img-element -- 고정 장식 이미지라 next/image 최적화가 필요 없다 */}
          <img
            src="/assets/timeblock-glow.svg"
            alt=""
            className="absolute inset-[-256.67%] max-w-none opacity-[var(--opacity-52)]"
          />
        </span>
      )}

      {edge && (
        // Figma Edge: 아래쪽 1px 선 (label/normal). 아이콘이 아니라 선이라 div로 그린다
        <span
          aria-hidden
          className="absolute inset-x-[var(--space-timeblock-edge-x)] bottom-0 h-hairline bg-label-normal"
        />
      )}
    </div>
  );
}

/** Type = Month: 월 뷰 날짜 칸 안의 한 줄 (카테고리 색 Color Swatch Small + 시작 시각 + 제목) */
function MonthItem({
  status = "not_started",
  interaction = "default",
  title,
  caption,
  color = "var(--primary-normal)",
  type: _type,
  favorite: _favorite,
  edge: _edge,
  onStatusClick: _onStatusClick,
  onFavoriteChange: _onFavoriteChange,
  className,
  selectable: _selectable,
  selected: _selected,
  onSelect: _onSelect,
  ...rest
}: TaskItemProps) {
  void _selectable;
  void _selected;
  void _onSelect;
  void _type;
  void _favorite;
  void _edge;
  void _onStatusClick;
  void _onFavoriteChange;
  return (
    <div
      data-interaction={interaction}
      className={cn(
        "interaction flex h-[var(--size-month-chip-h)] min-w-0 shrink-0 items-center gap-2xs rounded-md px-2xs outline-none",
        // Focused: Task Detail·Task Menu가 떠 있거나 끄는 동안 제자리에 남은 일정
        interaction === "focused" && "bg-fill-alternative",
        // Pressed: 손에 들린 모양. 리스트 행(Inbox·Today)의 Pressed와 같은 배경·그림자·투명도
        interaction === "pressed" &&
          "bg-fill-normal shadow-xlarge opacity-[var(--opacity-74)] backdrop-blur-[var(--blur-task-item-pressed)]",
        className,
      )}
      {...rest}
    >
      <ColorSwatch size="small" color={color} />
      {caption && <span className="shrink-0 typo-caption-1-tabular-regular text-label-alternative">{caption}</span>}
      <span
        className={cn(
          "min-w-0 flex-1 truncate typo-caption-1-tabular-regular",
          status === "completed" ? "text-label-assistive line-through" : "text-label-normal",
        )}
      >
        {title}
      </span>
    </div>
  );
}
