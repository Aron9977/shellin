"use client";

import { useRef, useState } from "react";
import type { Task } from "@/data/sample";
import { parseTaskInput, type TaskDraft } from "@/lib/tasks";
import { InboxRow } from "./InboxRow";
import { TaskInput } from "./TaskInput";
import { TaskItem } from "./TaskItem";
import { Avatar } from "./ui/Avatar";
import { Divider } from "./ui/Divider";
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
 * Figma의 배경 그라데이션·그림자는 장식이라 넣지 않았다.
 */
type GnbProps = {
  /** 인박스 일정 (date가 없는 일정). 새로 추가한 일정이 맨 위 */
  inbox: Task[];
  /** 강조할 인박스 일정 (Inbox Row Variant=Focused) */
  focusedId?: string;
  /** Task Input에서 Enter(또는 보내기). "제목/설명"은 나눠서 넘긴다. 제목이 비면 부르지 않는다 */
  onAddTask?: (draft: TaskDraft) => void;
  className?: string;
};

export function Gnb({ inbox, focusedId, onAddTask, className }: GnbProps) {
  const [tab, setTab] = useState<"control" | "inbox">("inbox");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // 추가 후에도 입력창에 포커스를 남겨 연속으로 적을 수 있게 한다 (PRD 5장)
  const submitDraft = () => {
    inputRef.current?.focus();
    const parsed = parseTaskInput(draft);
    if (!parsed) return;
    onAddTask?.(parsed);
    setDraft("");
    // 새 일정은 맨 위에 오므로 목록을 맨 위로 올린다
    listRef.current?.scrollTo({ top: 0 });
  };

  return (
    <aside
      className={[
        "flex h-full w-gnb shrink-0 overflow-clip rounded-2xl bg-background-elevated",
        className,
      ].join(" ")}
    >
      {/* 아이콘 메뉴 */}
      <nav className="flex w-control-xl shrink-0 flex-col items-center justify-between px-xs pt-2xl pb-5xl">
        <div className="flex flex-col items-center gap-5xl">
          <Avatar />
          <div className="flex flex-col items-center gap-2xl">
            <IconButton variant="tertiary" label="캘린더" icon="calendar" />
            <IconButton variant="tertiary" label="보기" icon="grid" />
            <IconButton variant="tertiary" label="설정" icon="setting" />
            {/* Figma에 설정 아이콘이 두 번 놓여 있다 */}
            <IconButton variant="tertiary" label="설정" icon="setting" />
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
          />
          <IconButton
            variant="assistive"
            label="중요 일정만"
            icon="star"
            className="opacity-[var(--opacity-61)]"
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-lg">
          <Divider className="opacity-[var(--opacity-35)]" />

          <div className="relative min-h-0 flex-1">
            <ul ref={listRef} className="flex h-full flex-col overflow-y-auto px-xs pb-xs [scrollbar-width:none]">
              {inbox.map((task) => (
                <li key={task.id}>
                  <InboxRow variant={task.id === focusedId ? "focused" : "default"}>
                    <TaskItem
                      type="inbox"
                      title={task.title}
                      caption={task.description}
                      favorite={task.isStarred}
                    />
                  </InboxRow>
                </li>
              ))}
            </ul>
            <ScrollBar percent="75%" className="absolute inset-y-0 right-0 opacity-[var(--opacity-61)]" />
          </div>

          <div className="flex flex-col justify-end px-xs pb-xl">
            <TaskInput
              state="expanded"
              value={draft}
              onValueChange={setDraft}
              onSubmit={submitDraft}
              inputRef={inputRef}
            />
          </div>
        </div>
      </section>
    </aside>
  );
}
