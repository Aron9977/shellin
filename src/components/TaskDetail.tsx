"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { fromMinutes, formatTime, newBlockMinutes, SLOT_MINUTES, toMinutes } from "@/lib/schedule";
import type { TaskStatus } from "@/types/task";
import { DatePicker } from "./DatePicker";
import { Divider } from "./ui/Divider";
import { FavoriteToggle } from "./ui/FavoriteToggle";
import { IconButton } from "./ui/IconButton";
import type { MenuItem } from "./ui/Menu";
import { Popover, type PopoverAnchor, type PopoverPlacement } from "./ui/Popover";
import { ResourceActionArea } from "./ui/ResourceActionArea";
import { Select } from "./ui/Select";
import { SolidButton } from "./ui/SolidButton";
import { TextButton } from "./ui/TextButton";
import { TextField } from "./ui/TextField";

/**
 * Task Detail (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 일정 하나의 모든 값을 보고 고치는 팝업. 투두리스트·타임블록·인박스·월 뷰의 일정을 누르면 그 옆에 뜬다.
 * variant 속성 → props: Mode = Edit | Create → mode
 *   Edit: 있는 일정을 고친다. 아래 왼쪽 "삭제"
 *   Create: 카테고리 그룹의 + 로 새 일정을 만든다 (날짜·카테고리가 미리 채워짐). 버튼 글자 "추가"
 * 구성 (디자인 시스템 부품만, 판은 Popover. 2026-12-10에 다시 짰다). 안쪽 space/md, 묶음 사이 space/sm
 *   제목 · 설명: 한 상자(fill/alternative, radius/lg, 테두리 line/neutral → 포커스가 안에 있으면 label/alternative)
 *     위 제목 TextField(Underline 40px, 오른쪽 끝 Favorite Toggle) + 아래 설명 TextField(Plain, Wrap)
 *   Divider
 *   Rows: 이름(Label 1/Medium label/alternative, 열 너비 space/5xl) + 입력(남는 너비), 줄 사이 space/xs
 *     상태 Select(Small: 미완료·진행중·완료) / 카테고리 Select(Small, "기본" = 카테고리 없음)
 *     날짜 Date Picker(디자인 시스템 Calendar_Small, 비우면 인박스) / 시간 Select 2개(15분 단위, "없음")
 *     마감: 값이 없으면 + (Icon Button Assistive)만 보이고, 누르면 Date Picker + 옆 X(Icon Button Assistive, 마감 지우기)
 *   Divider
 *   메모: TextField Box Large(Title "메모"), 늘 열려 있다
 *   Action Area: Resource/Action Area — 왼쪽 삭제(Text Button, status/negative), 오른쪽 취소(Text Button)·저장(Solid Button)
 * 키보드: 제목·설명에서 Enter, 어디서든 ⌘/Ctrl+Enter로 저장. Esc·바깥 클릭은 저장하지 않고 닫는다(Popover)
 * 값 규칙 (PRD 4장): 날짜가 없으면 시간도 없다. 시작만 고르면 종료는 시작 + 기본 일정 길이. 제목은 필수.
 */
export type TaskDetailMode = "edit" | "create";
export type TaskDetailValues = Omit<Task, "id">;

type TaskDetailProps = {
  mode?: TaskDetailMode;
  /** 처음 값 (Edit: 그 일정, Create: 미리 채울 값) */
  task: TaskDetailValues;
  categories: Category[];
  /** 오늘 (Date Picker의 오늘 표시·"오늘" 버튼). 없으면 이 기기의 오늘 */
  today?: string;
  anchor: PopoverAnchor;
  placement?: PopoverPlacement;
  onSave?: (values: TaskDetailValues) => void;
  onDelete?: () => void;
  onClose?: () => void;
};

const STATUSES: MenuItem[] = (
  [
    ["not_started", "미완료"],
    ["in_progress", "진행중"],
    ["completed", "완료"],
  ] as [TaskStatus, string][]
).map(([value, label]) => ({ value, label, text: label }));

/** 시간 고르기: 하루 96칸(15분). 값은 "HH:MM", 글자는 시간 표기 방식(12/24) */
const NO_TIME = "";
function timeOptions(): MenuItem[] {
  const options: MenuItem[] = [{ value: NO_TIME, label: "없음", text: "없음" }];
  for (let m = 0; m < 24 * 60; m += SLOT_MINUTES) {
    const time = fromMinutes(m);
    options.push({ value: time, label: formatTime(time), text: formatTime(time) });
  }
  return options;
}

export function TaskDetail({
  mode = "edit",
  task,
  categories,
  today = new Date().toLocaleDateString("sv-SE"),
  anchor,
  placement = "side",
  onSave,
  onDelete,
  onClose,
}: TaskDetailProps) {
  const [values, setValues] = useState<TaskDetailValues>(task);
  const [titleError, setTitleError] = useState(false);
  // 마감은 값이 있거나 + 를 눌렀을 때만 입력칸을 보인다. X로 지우고 다시 + 로
  const [showDue, setShowDue] = useState(Boolean(task.dueDate));
  const set = (patch: Partial<TaskDetailValues>) => setValues((v) => ({ ...v, ...patch }));
  const times = timeOptions();
  const categoryOptions: MenuItem[] = [
    { value: "", label: "기본", text: "기본" },
    ...categories.map((c) => ({
      value: c.id,
      text: c.name,
      label: (
        <span className="flex items-center gap-xs">
          <span aria-hidden className="size-icon-2xs shrink-0 rounded-full" style={{ backgroundColor: `var(--${c.color})` }} />
          {c.name}
        </span>
      ),
    })),
  ];

  const setDate = (date: string) =>
    // 날짜를 비우면 인박스: 시간도 함께 비운다
    set(date ? { date } : { date: undefined, startTime: undefined, endTime: undefined });
  const setStart = (start: string) => {
    if (!start) return set({ startTime: undefined, endTime: undefined });
    // 처음 시작을 고르면 종료는 시작 + 기본 일정 길이. 이미 길이가 있으면 그 길이를 지킨다
    const length =
      values.startTime && values.endTime
        ? (toMinutes(values.endTime) - toMinutes(values.startTime) + 24 * 60) % (24 * 60) || newBlockMinutes()
        : newBlockMinutes();
    set({ startTime: start, endTime: fromMinutes(toMinutes(start) + length) });
  };
  const setEnd = (end: string) => {
    if (!end) return set({ startTime: undefined, endTime: undefined });
    set({ endTime: end, startTime: values.startTime ?? fromMinutes(toMinutes(end) - newBlockMinutes()) });
  };

  const save = () => {
    const title = values.title.trim();
    if (!title) {
      setTitleError(true);
      return;
    }
    const clean = (text?: string) => text?.trim() || undefined;
    onSave?.({
      ...values,
      title,
      description: clean(values.description),
      memo: clean(values.memo),
      dueDate: values.dueDate || undefined,
    });
  };
  const saveOnEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      save();
    }
  };
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    }
  };

  return (
    <Popover anchor={anchor} placement={placement} onClose={onClose} ariaLabel={mode === "create" ? "새 일정" : "일정 상세"}>
      <div onKeyDown={handleKeyDown} className="flex w-[var(--size-task-detail-w)] flex-col">
        <div className="flex flex-col gap-sm p-md">
          {/* 제목 · 설명: 한 상자. 위에 제목(Underline, 오른쪽 끝 중요 별), 그 아래 설명(Plain).
              둘 중 하나에 포커스가 있으면 상자 테두리가 진해지고(Active), 바깥을 누르면 돌아온다 */}
          <div className="flex flex-col gap-2xs rounded-lg bg-fill-alternative px-sm pt-xs pb-xs ring-1 ring-line-neutral ring-inset focus-within:ring-label-alternative">
            <TextField
              variant="underline"
              size="40px"
              ariaLabel="제목"
              placeholder="제목"
              autoFocus
              error={titleError}
              value={values.title}
              onChange={(e) => {
                set({ title: e.target.value });
                if (e.target.value.trim()) setTitleError(false);
              }}
              onKeyDown={saveOnEnter}
              trailingContent={
                <FavoriteToggle ariaLabel="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
              }
            />
            <TextField
              variant="plain"
              textDisplay="wrap"
              ariaLabel="설명"
              placeholder="설명"
              value={values.description ?? ""}
              onChange={(e) => set({ description: e.target.value })}
              // 설명은 목록에 한 줄로 보이는 글이라 줄을 바꾸지 않는다. Enter는 제목처럼 저장
              onKeyDown={saveOnEnter}
            />
          </div>

          <Divider />

          {/* Rows: 이름 열(space/5xl) + 남는 너비를 채우는 입력 */}
          <div className="flex flex-col gap-xs">
            <Row label="상태">
            <Select
              size="small"
              ariaLabel="상태"
              options={STATUSES}
              value={values.status}
              onChange={(status) => set({ status: status as TaskStatus })}
            />
            </Row>
            <Row label="카테고리">
            <Select
              size="small"
              ariaLabel="카테고리"
              options={categoryOptions}
              value={values.categoryId ?? ""}
              onChange={(id) => set({ categoryId: id || undefined })}
            />
            </Row>
            <Row label="날짜">
            {/* 비우면 인박스 */}
            <DatePicker ariaLabel="날짜" placeholder="날짜 없음 (인박스)" today={today} value={values.date} onChange={(d) => setDate(d ?? "")} />
            </Row>
            <Row label="시간">
            <div className="flex w-full items-center gap-2xs">
              <Select
                size="small"
                ariaLabel="시작 시간"
                searchTab
                disable={!values.date}
                options={times}
                value={values.startTime ?? NO_TIME}
                onChange={setStart}
              />
              <span className="typo-label-1-regular text-label-alternative">–</span>
              <Select
                size="small"
                ariaLabel="종료 시간"
                searchTab
                disable={!values.date}
                options={times}
                value={values.endTime ?? NO_TIME}
                onChange={setEnd}
              />
            </div>
            </Row>
            <Row label="마감">
            {showDue ? (
              <div className="flex w-full items-center gap-xs">
                <DatePicker ariaLabel="마감" placeholder="마감 없음" today={today} value={values.dueDate} onChange={(d) => set({ dueDate: d })} />
                <IconButton
                  variant="assistive"
                  icon="x"
                  ariaLabel="마감 지우기"
                  onClick={() => {
                    set({ dueDate: undefined });
                    setShowDue(false);
                  }}
                />
              </div>
            ) : (
              // 다른 줄의 입력과 같은 높이(Select Small)로 둬 줄 간격이 흔들리지 않게 한다
              <div className="flex h-control-md items-center">
                <IconButton variant="assistive" icon="plus" ariaLabel="마감 추가" onClick={() => setShowDue(true)} />
              </div>
            )}
            </Row>
          </div>

          <Divider />

          <TextField
            variant="box-large"
            heading="메모"
            ariaLabel="메모"
            placeholder="자세한 내용을 적어 두세요"
            rows={4}
            value={values.memo ?? ""}
            onChange={(e) => set({ memo: e.target.value })}
          />
        </div>

        {/* 판(Popover)은 열린 Select 목록이 잘리지 않게 자르지 않는다. 아래 모서리는 Action Area가 따라 둥글린다 */}
        <ResourceActionArea
          className="rounded-b-lg"
          leadingContent={
            mode === "edit" && onDelete ? (
              <TextButton variant="assistive" negative onClick={onDelete}>
                삭제
              </TextButton>
            ) : undefined
          }
          trailingContent={
            <div className="flex items-center gap-sm">
              <TextButton variant="assistive" onClick={onClose}>
                취소
              </TextButton>
              <SolidButton onClick={save}>{mode === "create" ? "추가" : "저장"}</SolidButton>
            </div>
          }
        />
      </div>
    </Popover>
  );
}

/** 한 줄: 왼쪽 이름(Label 1/Medium label/alternative, 너비 space/5xl), 오른쪽 입력(남는 너비) */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-xs">
      <span className="w-5xl shrink-0 typo-label-1-medium text-label-alternative">{label}</span>
      <div className="flex min-w-0 flex-1 items-center">{children}</div>
    </div>
  );
}
