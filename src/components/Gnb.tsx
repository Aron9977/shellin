"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Task } from "@/data/sample";
import { parseTaskInput, type TaskDraft } from "@/lib/tasks";
import { GnbMenu } from "./GnbMenu";
import { InboxRow } from "./InboxRow";
import { TaskInput } from "./TaskInput";
import { TaskItem } from "./TaskItem";
import { Avatar } from "./ui/Avatar";
import { Divider } from "./ui/Divider";
import { FavoriteButton } from "./ui/FavoriteButton";
import { IconButton } from "./ui/IconButton";
import { ScrollBar } from "./ui/ScrollBar";
import { ResourceButton } from "./ui/ResourceButton";
import { SegmentedControl } from "./ui/SegmentedControl";
import { TextField } from "./ui/TextField";

/**
 * GNB (Figma: GNB, Variant=Inbox — Home 126:82379)
 * 왼쪽 아이콘 메뉴(48) + 세로 Divider + 인박스·컨트롤 패널(318)
 *   배경 background/elevated, 라운드 radius/2xl
 * 컨트롤 탭(미니 캘린더, 현황, 필터)은 PRD 7장 6단계에서 만든다. 지금은 인박스 탭만 그린다.
 *
 * variant 속성: Scrolled = True | False (Figma 58:97144, 251:89009)
 *   인박스 목록을 맨 아래까지 내렸으면(또는 넘치지 않으면) True, 아래에 더 있으면 False.
 *   False: 스크롤 바(61%)가 실제 스크롤 위치를 따라 움직인다. True: 스크롤 바를 숨긴다.
 *   스크롤 바는 스크롤하는 동안에만 나타나고, 멈추고 잠시 뒤(SCROLLBAR_HIDE_DELAY) 사라진다.
 *   scrolled를 주면 그 상태로 고정한다(스토리용).
 * Figma 레이어 (아래 → 위)
 *   Gradient: Figma에서 숨김 (Rectangle 1, 2 모두 꺼짐) → 그리지 않는다
 *   GNB 아이콘 메뉴, Divider, Inbox
 *   Inbox > Input Area > Background: 목록 아래 64px를 덮는 페이드(배경 흐림) → 목록 위, 입력창 아래
 *   값은 component-values.css (--gnb-fade)
 * GNB 바깥 그림자: Shadow/Xlarge
 */
/** 스크롤을 멈춘 뒤 스크롤 바를 숨기기까지 (ms) */
const SCROLLBAR_HIDE_DELAY = 800;

type GnbProps = {
  /** 인박스 일정 (date가 없는 일정). 새로 추가한 일정이 맨 위 */
  inbox: Task[];
  /** 강조할 인박스 일정들 (Inbox Row Variant=Focused). 여러 개를 함께 강조할 수 있다 */
  focusedIds?: readonly string[];
  /** Task Input에서 Enter(또는 보내기). "제목/설명"은 나눠서 넘긴다. 제목이 비면 부르지 않는다 */
  onAddTask?: (draft: TaskDraft) => void;
  /** 인박스 일정의 별을 눌렀을 때 (중요 표시 켜고 끄기) */
  onToggleStar?: (id: string) => void;
  /** Figma "Scrolled". 주면 그 상태로 고정, 없으면 목록 스크롤로 정한다 */
  scrolled?: boolean;
  className?: string;
};

export function Gnb({ inbox, focusedIds = [], onAddTask, onToggleStar, scrolled: scrolledProp, className }: GnbProps) {
  const [tab, setTab] = useState<"control" | "inbox">("inbox");
  const [query, setQuery] = useState("");
  // 한글을 조합하는 중이면 마지막 글자를 덜 된 것으로 보고 찾는다 (withoutComposingTail).
  // "케이크"를 치는 동안 "켕", "케잌"처럼 다음 자음이 받침으로 붙어 결과가 빠졌다 돌아오며 깜박이는 것을 막는다
  const [composing, setComposing] = useState(false);
  // 검색창에 포커스가 있을 때만 일정 안의 검색어를 denotives/skyblue로 칠한다
  const [searching, setSearching] = useState(false);
  // 검색창 옆 별: 켜면 중요 표시(is_starred)한 일정만 목록에 남긴다
  const [starredOnly, setStarredOnly] = useState(false);
  // 검색: 제목이나 설명에 검색어가 들어 있는 일정만 남긴다 (대소문자·앞뒤 공백 무시). 별 필터와 함께 걸린다
  const keyword = (composing ? withoutComposingTail(query) : query).trim().toLowerCase();
  const visibleInbox = useMemo(
    () =>
      inbox.filter(
        (task) =>
          (!starredOnly || task.isStarred) &&
          (!keyword ||
            task.title.toLowerCase().includes(keyword) ||
            (task.description ?? "").toLowerCase().includes(keyword)),
      ),
    [inbox, starredOnly, keyword],
  );
  // 필터(별, 검색어)로 목록이 바뀔 때: 남는 일정은 그대로, 빠지는 일정만 흐려지며 접히고, 다시 들어오는 일정은 떠오른다
  const rows = useFilterRows(inbox, visibleInbox);
  const [draft, setDraft] = useState("");
  // Task Input의 별: 켜고 적으면 새 일정에 중요 표시. 추가하면 다시 꺼진다
  const [draftStarred, setDraftStarred] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // 목록 스크롤: 보이는 비율, 위치, 맨 위·맨 아래 도착 여부
  const [scroll, setScroll] = useState({ percent: 100, position: 0, atStart: true, atEnd: true });
  // 스크롤하는 동안만 true
  const [scrolling, setScrolling] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScroll({
      percent: el.scrollHeight ? (el.clientHeight / el.scrollHeight) * 100 : 100,
      position: max > 0 ? (el.scrollTop / max) * 100 : 0,
      atStart: el.scrollTop <= 1,
      atEnd: max <= 1 || el.scrollTop >= max - 1,
    });
  }, []);

  const handleScroll = () => {
    measure();
    setScrolling(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setScrolling(false), SCROLLBAR_HIDE_DELAY);
  };
  useEffect(() => () => clearTimeout(hideTimer.current), []);

  useEffect(() => {
    measure();
    const el = listRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, rows.list.length]);

  const scrolled = scrolledProp ?? scroll.atEnd;

  // 추가 후에도 입력창에 포커스를 남겨 연속으로 적을 수 있게 한다 (PRD 5장)
  const submitDraft = () => {
    inputRef.current?.focus();
    const parsed = parseTaskInput(draft);
    if (!parsed) return;
    onAddTask?.(draftStarred ? { ...parsed, isStarred: true } : parsed);
    setDraft("");
    setDraftStarred(false);
    // 새 일정은 맨 위에 오므로 목록을 맨 위로 올린다
    listRef.current?.scrollTo({ top: 0 });
  };

  return (
    <aside
      data-scrolled={scrolled}
      className={[
        "relative isolate flex h-full w-gnb shrink-0 overflow-clip rounded-2xl bg-background-elevated shadow-xlarge",
        className,
      ].join(" ")}
    >
      {/* 아이콘 메뉴 */}
      <nav className="flex w-control-xl shrink-0 flex-col items-center justify-between px-xs pt-2xl pb-3xl">
        <div className="flex flex-col items-center gap-5xl">
          <Avatar />
          {/* GNB Menu 3개, 간격 space/xl (Figma: 캘린더만 Active=True) */}
          <div className="flex flex-col items-center gap-xl">
            <GnbMenu active label="캘린더" icon="calendar" />
            <GnbMenu label="보기" icon="grid" />
            <GnbMenu label="설정" icon="setting" />
          </div>
        </div>
        <IconButton
          variant="tertiary"
          label="도움말"
          icon="question"
          className="opacity-[var(--opacity-52)]"
        />
      </nav>

      <Divider vertical className="opacity-[var(--opacity-28)]" />

      {/* 인박스 패널 */}
      <section className="flex min-w-0 flex-1 flex-col gap-md pt-2xl">
        <header className="flex items-center justify-between px-sm">
          <SegmentedControl
            className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
            ariaLabel="패널 전환"
            value={tab}
            onChange={setTab}
          >
            <ResourceButton value="control" label="컨트롤" />
            <ResourceButton value="inbox" label="인박스" />
          </SegmentedControl>
          <IconButton
            variant="assistive"
            label="패널 접기"
            icon="drawer"
            className="opacity-[var(--opacity-61)]"
          />
        </header>

        <div className="flex items-center gap-sm px-sm">
          <TextField
            label="일정 검색"
            placeholder="일정을 검색하세요"
            leadingIcon="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={() => setComposing(false)}
            onFocus={() => setSearching(true)}
            onBlur={() => setSearching(false)}
          />
          {/* 중요 일정만 보기. 켜면 아래 목록에 별 표시한 일정만 남는다 (꺼짐 61%, 켜짐 100%는 컴포넌트가 정한다) */}
          <FavoriteButton aria-label="중요 일정만 보기" active={starredOnly} onActiveChange={setStarredOnly} />
        </div>

        {/* Trailing Content: Divider · Inbox List · Input Area, 간격 space/xs (Figma 58:98625) */}
        <div className="relative flex min-h-0 flex-1 flex-col gap-xs">
          {/* Divider는 위 페이드보다 위에 둬서 스크롤해도 가려지지 않게 한다 */}
          <Divider className="relative z-20 opacity-[var(--opacity-35)]" />
          {/* Trailing Content > Background (Figma 274:25405): 맨 위(Divider부터) 48px(space/3xl) 페이드, 목록 위·Divider 아래.
              background/elevated가 위에서 불투명 → 82% 지점 투명, 배경 흐림 4 → 2px (흐림도 위에서 아래로 약해지게 마스크).
              목록을 내려 일정이 위로 넘어갈 때만 보인다 */}
          <div
            aria-hidden
            className={[
              "pointer-events-none absolute inset-x-0 top-0 z-10 h-3xl transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
              scroll.atStart ? "opacity-0" : "opacity-100",
            ].join(" ")}
          >
            <div className="absolute inset-0 backdrop-blur-[var(--blur-gnb-fade)] [mask-image:linear-gradient(to_top,transparent,black)]" />
            <div className="absolute inset-0 bg-[image:var(--gnb-fade-top-gradient)]" />
          </div>

          <div className="relative min-h-0 flex-1">
            {/* Inbox List: 왼쪽 space/xs, 오른쪽 space/2xs (Figma Scrolled=False).
                아래는 페이드(64)만큼 여백을 둬 맨 아래까지 내리면 마지막 일정이 가려지지 않는다 */}
            <ul
              ref={listRef}
              onScroll={handleScroll}
              className="flex h-full flex-col overflow-y-auto pr-2xs pl-xs pb-5xl [scrollbar-width:none]"
            >
              {rows.list.map(({ task, state }) => (
                <li
                  key={task.id}
                  aria-hidden={state === "leave" || undefined}
                  className={
                    state === "enter"
                      ? "grid animate-inbox-filter motion-reduce:animate-none"
                      : state === "leave"
                        ? "pointer-events-none grid animate-inbox-filter-out"
                        : undefined
                  }
                >
                  {/* 들어오고 빠질 때 행 높이가 펼쳐지고 접히도록, 그동안만 안을 자른다 */}
                  <div className={state === "stay" ? undefined : "min-h-0 overflow-clip"}>
                  <InboxRow variant={focusedIds.includes(task.id) ? "focused" : "default"}>
                    <TaskItem
                      type="inbox"
                      title={highlight(task.title, keyword, searching)}
                      caption={task.description && highlight(task.description, keyword, searching)}
                      favorite={task.isStarred}
                      onFavoriteToggle={() => onToggleStar?.(task.id)}
                    />
                  </InboxRow>
                  </div>
                </li>
              ))}
            </ul>
            {/* Input Area > Background (Figma 166:73343): 목록 아래 64px 페이드. 입력창 뒤에 늘 깔린다.
                흐림을 한 번에 깔면 위쪽 경계에 선이 생겨서, 흐림도 색처럼 위에서 아래로 서서히 세지게 마스크를 씌운다 */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-5xl">
              <div className="absolute inset-0 backdrop-blur-[var(--blur-gnb-fade)] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
              <div className="absolute inset-0 bg-[image:var(--gnb-fade-gradient)]" />
            </div>
            {/* 스크롤 바 (61%): Scrolled=False이고 스크롤하는 중일 때만 나타난다 */}
            {scroll.percent < 100 && (
              <ScrollBar
                percent={scroll.percent}
                position={scroll.position}
                className={[
                  "pointer-events-none absolute inset-y-0 right-0 transition-opacity duration-[var(--duration-scrollbar)] motion-reduce:transition-none",
                  !scrolled && (scrolling || scrolledProp === false) ? "opacity-[var(--opacity-61)]" : "opacity-0",
                ].join(" ")}
              />
            )}
          </div>

          <div className="flex flex-col justify-end px-xs pb-xl">
            <TaskInput
              value={draft}
              onValueChange={setDraft}
              onSubmit={submitDraft}
              inputRef={inputRef}
              favorite={draftStarred}
              onFavoriteChange={setDraftStarred}
            />
          </div>
        </div>
      </section>
    </aside>
  );
}

type FilterRow = { task: Task; state: "stay" | "enter" | "leave" };

/**
 * 필터로 걸러진 목록을 화면에 그릴 행으로 바꾼다.
 *   stay: 계속 보이는 일정 (애니메이션 없음)
 *   enter: 필터가 풀려 다시 들어온 일정 (떠오르며 나타남). 방금 새로 추가한 일정은 enter가 아니라 stay
 *   leave: 필터에 걸려 빠지는 일정. 원래 자리에서 흐려지며 접히고, --duration-inbox-filter가 지나면 지운다
 *     (animationend는 탭이 가려져 있으면 늦게 오거나 안 와서 시간으로 지운다)
 * 움직임을 줄이는 설정이면 빠지는 일정을 바로 지운다.
 */
function useFilterRows(inbox: Task[], visible: Task[]) {
  const [list, setList] = useState<FilterRow[]>(() => visible.map((task) => ({ task, state: "stay" })));
  const knownIds = useRef(new Set(inbox.map((task) => task.id)));

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visibleIds = new Set(visible.map((task) => task.id));
    const known = knownIds.current;
    setList((prev) => {
      const shown = new Set(prev.filter((row) => row.state !== "leave").map((row) => row.task.id));
      // 빠지는 일정은 바로 앞에 남는 일정 뒤에 붙여 원래 자리를 지킨다 (null = 맨 앞)
      const leavingAfter = new Map<string | null, FilterRow[]>();
      let anchor: string | null = null;
      for (const row of prev) {
        if (visibleIds.has(row.task.id)) {
          anchor = row.task.id;
        } else if (!reduceMotion) {
          const leaving: FilterRow = { task: row.task, state: "leave" };
          leavingAfter.set(anchor, [...(leavingAfter.get(anchor) ?? []), leaving]);
        }
      }
      const next: FilterRow[] = [...(leavingAfter.get(null) ?? [])];
      for (const task of visible) {
        const state = shown.has(task.id) || !known.has(task.id) ? "stay" : "enter";
        next.push({ task, state }, ...(leavingAfter.get(task.id) ?? []));
      }
      return next;
    });
    knownIds.current = new Set(inbox.map((task) => task.id));

    // 빠지는 애니메이션이 끝날 즈음 leave 행을 지운다. 그사이 다시 들어온 일정은 leave가 아니라 남는다
    const duration = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--duration-inbox-filter"),
    );
    const timer = setTimeout(
      () => setList((prev) => prev.filter((row) => row.state !== "leave" || visibleIds.has(row.task.id))),
      Number.isFinite(duration) ? duration : 0,
    );
    return () => clearTimeout(timer);
  }, [inbox, visible]);

  return { list };
}

/**
 * 문구에서 검색어(대소문자 무시)를 찾아 감싼다. active면 denotives/skyblue, 아니면 원래 글자색으로
 * --duration-inbox-filter 동안 부드럽게 바뀐다. 검색어가 없으면 문구를 그대로 돌려준다.
 */
function highlight(text: string, keyword: string, active: boolean): ReactNode {
  if (!keyword) return text;
  const lower = text.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  for (let at = lower.indexOf(keyword); at >= 0; at = lower.indexOf(keyword, from)) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <span
        key={at}
        className={[
          "transition-colors duration-[var(--duration-inbox-filter)] ease-[var(--ease-inbox-filter)] motion-reduce:transition-none",
          active ? "text-denotives-skyblue" : "text-current",
        ].join(" ")}
      >
        {text.slice(at, at + keyword.length)}
      </span>,
    );
    from = at + keyword.length;
  }
  if (from === 0) return text;
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

/**
 * 한글 조합 중인 검색어의 마지막 글자에서 아직 확정되지 않은 부분을 뺀다.
 *   끝의 홑자모는 지운다: "케이ㅋ" → "케이"
 *   마지막 음절의 받침은 지운다 (다음 글자의 첫소리일 수 있다): "켕" → "케", "케잌" → "케이"
 */
function withoutComposingTail(text: string): string {
  const trimmed = text.replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, "");
  const last = trimmed.charCodeAt(trimmed.length - 1);
  const HANGUL_FIRST = 0xac00;
  const HANGUL_LAST = 0xd7a3;
  const FINALS = 28;
  if (last >= HANGUL_FIRST && last <= HANGUL_LAST) {
    const final = (last - HANGUL_FIRST) % FINALS;
    if (final > 0) return trimmed.slice(0, -1) + String.fromCharCode(last - final);
  }
  return trimmed;
}
