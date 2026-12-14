"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Category, Task } from "@/data/sample";
import { highlight } from "@/lib/highlight";
import { dateParts } from "@/lib/schedule";
import { findKeyword } from "@/lib/search";
import { taskCaption } from "@/lib/task-caption";
import { EmptyView } from "./ui/EmptyView";
import { ListCell } from "./ui/ListCell";
import { ScrollBar } from "./ui/ScrollBar";
import { StatusToggle, type StatusToggleState } from "./ui/StatusToggle";
import { TextField } from "./ui/TextField";

/**
 * Task Search (2026-12-14, Figma에 아직 없음 → 코드 먼저)
 * 전체 일정 검색 팝업. 화면 가운데(위에서 1/5)에 뜨는 판 + 뒤 Dimmer(overlay/dimmer).
 * 인박스·투두리스트·타임블록을 가리지 않고 제목이나 설명에 검색어가 든 일정을 모두 찾는다.
 *
 * 구조 → 코드
 *   Task Search (fixed, 화면 전체)
 *     Dimmer: overlay/dimmer. 누르면 닫힌다
 *     Panel: 너비 --size-task-search-w(화면보다 넓어지지 않음), background/elevated, radius/lg, Shadow/Xlarge, line/alternative 테두리
 *       Search: TextField(Box, 40px, Leading Icon search). 열리면 바로 포커스
 *       List: 최대 높이 --size-task-search-max-h, 넘치면 스크롤 + Scroll Bar
 *         행 = List Cell(Fill Width=False, Vertical Padding 8px, Text Ellipsis). 목록 좌우 space/xs 안에 놓여 인터랙션 레이어가 글자 양옆에 space/xs 여백을 둔다
 *           (2026-12-15: Fill Width=True는 레이어가 글자 끝에 딱 맞아 양옆이 잘려 보였다)
 *           Leading Content: Status Toggle(Read Only, 카테고리 색). 인박스 일정(날짜 없음)은 없다
 *           제목: 검색어가 나온 글자는 primary/normal (GNB 인박스 검색과 같은 표시, lib/highlight)
 *           보조 문구: 위치("인박스" 또는 "10월 22일 (목)") · 마감기한 · 시간 · 설명 (lib/task-caption)
 *         새로 나타나는 행만 살짝 떠오른다(animate-panel-enter). 검색어가 바뀌어도 남는 행은 다시 그리지 않는다 (key = 일정 id)
 *       빈 상태: 검색어가 없으면 비워 두고, 결과가 없으면 Empty View(No Result)
 *       판의 최소 높이 --size-task-search-min-h(240). 검색창 아래 Divider는 없다(상자가 두 겹으로 보여 2026-12-15에 뺐다)
 *
 * 키보드: ↑↓ 행 이동(고른 행은 List Cell의 인터랙션 레이어 Focused), Enter 고르기, Esc 닫기.
 *   한글을 조합하는 중의 Enter·Esc는 조합을 끝내는 키라 건드리지 않는다.
 * 검색: lib/search.ts의 findKeyword. 한글 조합 중에도 찾는다 (GNB 인박스 검색과 같은 방식: 조합 중인 마지막 글자를 "그 글자로 시작하는 음절"로 본다)
 */
type TaskSearchProps = {
  tasks: Task[];
  categories: Category[];
  /** 오늘 "2026-10-22". 보조 문구의 D-day 계산에 쓴다 */
  today: string;
  /** 검색어. 주면 바깥이 정하고(onQueryChange로 알린다), 안 주면 스스로 기억한다 */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** 행을 누르거나 Enter로 골랐을 때 */
  onSelect: (taskId: string) => void;
  /** Dimmer를 누르거나 Esc를 눌렀을 때 */
  onClose: () => void;
};

const STATUS_STATE: Record<Task["status"], StatusToggleState> = {
  not_started: "unchecked",
  in_progress: "in-progress",
  completed: "checked",
};
const STATUS_LABEL: Record<Task["status"], string> = { not_started: "미완료", in_progress: "진행중", completed: "완료" };

/** 일정이 있는 곳: 날짜가 없으면 "인박스", 있으면 "10월 22일 (목)" */
function locationLabel(task: Task): string {
  if (!task.date) return "인박스";
  const { month, date, weekday } = dateParts(task.date);
  return `${month}월 ${date}일 (${weekday})`;
}

export function TaskSearch({ tasks, categories, today, query: queryProp, onQueryChange, onSelect, onClose }: TaskSearchProps) {
  const [ownQuery, setOwnQuery] = useState("");
  const query = queryProp ?? ownQuery;
  // 한글을 조합하는 중이면 마지막 글자를 "그 글자로 시작하는 음절"로 보고 찾는다 (lib/search.ts, GNB 인박스 검색과 같다)
  const [composing, setComposing] = useState(false);
  const keyword = query.trim();

  const results = useMemo(() => {
    if (!keyword) return [];
    return tasks.flatMap((task) => {
      const title = findKeyword(task.title, keyword, composing);
      const description = findKeyword(task.description ?? "", keyword, composing);
      return title.length > 0 || description.length > 0 ? [{ task, title, description }] : [];
    });
  }, [tasks, keyword, composing]);

  // ↑↓로 고른 행. 검색어가 바뀌면 첫 행으로 돌아온다
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevKeyword, setPrevKeyword] = useState(keyword);
  if (prevKeyword !== keyword) {
    setPrevKeyword(keyword);
    setActiveIndex(0);
  }
  const active = Math.min(activeIndex, results.length - 1);
  const activeId = results[active]?.task.id;

  const listRef = useRef<HTMLDivElement>(null);
  // 키보드로 옮긴 행이 목록 밖이면 보이는 곳까지만 스크롤한다 (마우스로 고를 때는 옮기지 않는다)
  const byKeyboard = useRef(false);
  useEffect(() => {
    if (!byKeyboard.current || !activeId) return;
    byKeyboard.current = false;
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  // 키보드는 창에서 듣는다: 행을 눌러 검색창에서 포커스가 빠져도 ↑↓·Enter·Esc가 그대로 듣는다 (떠 있는 동안은 이 팝업이 화면을 차지한다)
  const onKeyDown = (event: KeyboardEvent) => {
    // 조합 중의 Enter·Esc·방향키는 조합을 끝내거나 후보를 고르는 키다 (keyCode 229: Safari는 조합을 끝내는 Enter에 isComposing을 주지 않는다)
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (results.length === 0) return;
      event.preventDefault();
      byKeyboard.current = true;
      setActiveIndex(event.key === "ArrowDown" ? Math.min(active + 1, results.length - 1) : Math.max(active - 1, 0));
    } else if (event.key === "Enter" && activeId) {
      event.preventDefault();
      onSelect(activeId);
    }
  };
  const onKeyDownRef = useRef(onKeyDown);
  useEffect(() => {
    onKeyDownRef.current = onKeyDown;
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDownRef.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="일정 검색" className="fixed inset-0 z-50">
      {/* Dimmer */}
      <div aria-hidden className="absolute inset-0 bg-overlay-dimmer" onClick={onClose} />
      {/* Panel */}
      <div className="absolute top-1/5 left-1/2 flex max-h-3/4 min-h-[var(--size-task-search-min-h)] w-[var(--size-task-search-w)] max-w-full -translate-x-1/2 flex-col overflow-clip rounded-lg border border-line-alternative bg-background-elevated shadow-xlarge">
        {/* Search */}
        <div className="shrink-0 p-sm">
          <TextField
            autoFocus
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="task-search-list"
            aria-activedescendant={activeId ? `task-search-${activeId}` : undefined}
            ariaLabel="일정 검색"
            placeholder="일정을 검색하세요"
            leadingIcon="search"
            size="40px"
            value={query}
            onChange={(e) => {
              setOwnQuery(e.target.value);
              onQueryChange?.(e.target.value);
            }}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
          />
        </div>
        {results.length > 0 ? (
          // List
          <div className="relative flex min-h-0 flex-col">
            <div
              ref={listRef}
              id="task-search-list"
              role="listbox"
              aria-label="검색 결과"
              className="flex max-h-[var(--size-task-search-max-h)] min-h-0 flex-col overflow-y-auto px-xs pb-xs [scrollbar-width:none]"
            >
              {results.map(({ task, title, description }, index) => {
                const category = categories.find((c) => c.id === task.categoryId);
                return (
                  <ListCell
                    key={task.id}
                    id={`task-search-${task.id}`}
                    role="option"
                    aria-selected={index === active}
                    data-interaction={index === active ? "focused" : undefined}
                    className="shrink-0 animate-panel-enter cursor-pointer motion-reduce:animate-none"
                    verticalPadding="8px"
                    textEllipsis
                    leadingContent={
                      task.date && (
                        <StatusToggle
                          readOnly
                          state={STATUS_STATE[task.status]}
                          color={category ? `var(--${category.color})` : undefined}
                          ariaLabel={STATUS_LABEL[task.status]}
                        />
                      )
                    }
                    label={highlight(task.title, title)}
                    caption={[locationLabel(task), taskCaption(task, today, task.description && highlight(task.description, description))]
                      // 마감·시간·설명이 없으면 위치만
                      .filter(Boolean)
                      .flatMap((part, i) => (i === 0 ? [part] : [" · ", part]))}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => onSelect(task.id)}
                  />
                );
              })}
            </div>
            <ScrollBar target={listRef} />
          </div>
        ) : (
          keyword && <EmptyView variant="no-result" title="찾는 일정이 없어요" className="flex-1 justify-center pb-2xl" />
        )}
      </div>
    </div>
  );
}
