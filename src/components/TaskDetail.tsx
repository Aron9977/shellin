"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Category, Task } from "@/data/sample";
import { cn } from "@/lib/cn";
import { durationMinutes, fromMinutes, formatTime, newBlockMinutes, SLOT_MINUTES, toMinutes } from "@/lib/schedule";
import type { TaskStatus } from "@/types/task";
import { DatePicker } from "./DatePicker";
import { ColorSwatch } from "./ui/ColorSwatch";
import { FavoriteToggle } from "./ui/FavoriteToggle";
import { IconButton } from "./ui/IconButton";
import type { MenuItem } from "./ui/Menu";
import { Popover, type PopoverAnchor, type PopoverPlacement } from "./ui/Popover";
import { ResourceActionArea } from "./ui/ResourceActionArea";
import { Select } from "./ui/Select";
import { SolidButton } from "./ui/SolidButton";
import { StatusToggle, type StatusToggleState } from "./ui/StatusToggle";
import { Text } from "./ui/Text";
import { TextButton } from "./ui/TextButton";

/**
 * Task Detail (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 일정 하나의 모든 값을 보고 고치는 팝업. 투두리스트·타임블록·인박스·월 뷰의 일정을 누르면 그 옆에 뜬다.
 * variant 속성 → props: Mode = Edit | Create → mode
 *   Edit: 있는 일정을 고친다. 아래 왼쪽 "삭제"
 *   Create: 카테고리 그룹의 + 로 새 일정을 만든다 (날짜·카테고리가 미리 채워짐). 버튼 글자 "추가"
 * 구성 (디자인 시스템 부품만, 판은 Popover. 2026-12-10 저녁에 다시 짰다: Divider 없음, 글 입력은 상자 없이). 안쪽 space/md, 묶음 사이 space/sm
 *   제목 · 설명: 리소스 Text(TextField 안의 글자)를 바로 놓는다. 평소에는 글자만 보이고, 포커스가 안에 있을 때만 상자가 나타난다
 *     (fill/alternative + 테두리 line/neutral, radius/md. 글자가 아래 줄 이름과 같은 선에서 시작하게 상자는 space/xs만큼 바깥으로 나간다)
 *     제목 Text(40px Medium, 오른쪽 끝 Favorite Toggle) + 설명 Text(32px Regular, Wrap), 둘 사이 space/3xs (2026-12-14). 제목이 비어 저장하면 상자 테두리 status/negative
 *     Create로 뜨면 제목에 바로 포커스가 간다 (2026-12-14). Edit는 포커스를 옮기지 않는다
 *   Rows: 이름(Label 1/Medium label/alternative, 열 너비 space/5xl) + 입력(남는 너비), 줄 사이 space/xs
 *     상태 Select(Small: 미완료·진행중·완료, Leading Content = Status Toggle Read Only, 색은 카테고리 색)
 *       고른 값이 미완료면 Select의 값 왼쪽에는 Status Toggle을 보이지 않는다 (목록의 항목에는 그대로, 2026-12-14)
 *     카테고리 Select(Small, "기본" = 카테고리 없음, Leading Content = Color Swatch Small)
 *     날짜 Date Picker(디자인 시스템 Calendar_Small, 비우면 인박스) / 시간 Select 2개(15분 단위, "없음")
 *       종료 시간 목록 (2026-12-14): 시작 15분 뒤부터 24시간 뒤까지만 나오고, 항목마다 시작부터의 길이를 붙인다 — "16:30 (1시간 15분)".
 *       자정을 넘는 시각은 "다음 날 00:15 (9시간)". 저장 값은 그대로 "HH:MM"이고, 종료가 시작보다 이르거나 같으면 다음 날이다 (schedule.ts durationMinutes와 같은 규칙)
 *     마감: 값이 없으면 + (Icon Button Assistive, 아이콘 plus-fill opacity/52: 투두리스트 카테고리 이름 옆 + 와 같다)만 보이고, 누르면 Date Picker + 옆 X(Icon Button Assistive, 마감 지우기)
 *   메모: 줄 이름 "메모" 아래 Text(40px Regular, Wrap, 3줄부터 8줄까지 늘고 넘으면 안에서 스크롤). 제목처럼 포커스 때만 상자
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

const STATUSES: [TaskStatus, string, StatusToggleState][] = [
  ["not_started", "미완료", "unchecked"],
  ["in_progress", "진행중", "in-progress"],
  ["completed", "완료", "checked"],
];
/** 카테고리 없는 일정("기본")의 색: Status Toggle 기본 색과 같다 */
const DEFAULT_COLOR = "var(--primary-normal)";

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

/** 길이 글자: 15 → "15분", 120 → "2시간", 150 → "2시간 30분" */
function durationLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h}시간` : "", m ? `${m}분` : ""].filter(Boolean).join(" ");
}

/**
 * 종료 시간 고르기: 시작 뒤의 시각만 (시작 + 15분 ~ 시작 + 24시간). 시작이 없으면 하루 96칸 그대로.
 *   label(목록의 항목): "16:30 (1시간 15분)", 자정을 넘으면 "다음 날 00:15 (9시간)"
 *   text(Select에 보이는 값 · 검색): 길이를 뺀 "16:30", "다음 날 00:15"
 * 값은 "HH:MM" 그대로다. 종료가 시작보다 이르거나 같으면 다음 날 (durationMinutes와 같은 규칙)
 */
function endTimeOptions(start?: string): MenuItem[] {
  if (!start) return timeOptions();
  const options: MenuItem[] = [{ value: NO_TIME, label: "없음", text: "없음" }];
  const from = toMinutes(start);
  for (let length = SLOT_MINUTES; length <= 24 * 60; length += SLOT_MINUTES) {
    const time = fromMinutes(from + length);
    const text = `${from + length >= 24 * 60 ? "다음 날 " : ""}${formatTime(time)}`;
    options.push({ value: time, label: `${text} (${durationLabel(length)})`, text });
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
  const endTimes = endTimeOptions(values.startTime);
  // Create(일정 추가)로 뜨면 제목에 바로 포커스. Popover는 자리를 잡기 전까지 숨겨져 있어(invisible) 다음 프레임에 옮긴다
  const titleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode !== "create") return;
    const frame = requestAnimationFrame(() => titleRef.current?.querySelector("input")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [mode]);
  // 카테고리: 왼쪽에 카테고리 색(Color Swatch Small). 고른 카테고리의 색은 Select의 값 왼쪽에도 보인다
  const categoryOptions: MenuItem[] = [
    { value: "", label: "기본", text: "기본", leadingContent: <ColorSwatch size="small" color={DEFAULT_COLOR} /> },
    ...categories.map((c) => ({
      value: c.id,
      label: c.name,
      text: c.name,
      leadingContent: <ColorSwatch size="small" color={`var(--${c.color})`} />,
    })),
  ];
  // 상태: 왼쪽에 그 상태의 체크박스(Status Toggle, 누를 수 없는 표시). 색은 고른 카테고리 색
  const category = categories.find((c) => c.id === values.categoryId);
  const statusColor = category ? `var(--${category.color})` : DEFAULT_COLOR;
  const statusOptions: MenuItem[] = STATUSES.map(([value, label, state]) => ({
    value,
    label,
    text: label,
    leadingContent: <StatusToggle readOnly state={state} color={statusColor} ariaLabel={label} />,
  }));

  const setDate = (date: string) =>
    // 날짜를 비우면 인박스: 시간도 함께 비운다
    set(date ? { date } : { date: undefined, startTime: undefined, endTime: undefined });
  const setStart = (start: string) => {
    if (!start) return set({ startTime: undefined, endTime: undefined });
    // 처음 시작을 고르면 종료는 시작 + 기본 일정 길이. 이미 길이가 있으면 그 길이를 지킨다
    const length =
      values.startTime && values.endTime ? durationMinutes(values.startTime, values.endTime) : newBlockMinutes();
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
          {/* 제목 · 설명: 리소스 Text를 바로 놓는다. 평소에는 글자만, 둘 중 하나에 포커스가 있을 때만 상자가 나타난다 */}
          <FocusBox error={titleError} gap>
            <div ref={titleRef} className="flex items-center gap-xs">
              <Text
                size="40px"
                weight="medium"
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
              />
              <FavoriteToggle ariaLabel="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
            </div>
            <Text
              textDisplay="wrap"
              ariaLabel="설명"
              placeholder="설명"
              value={values.description ?? ""}
              onChange={(e) => set({ description: e.target.value })}
              // 설명은 목록에 한 줄로 보이는 글이라 줄을 바꾸지 않는다. Enter는 제목처럼 저장
              onKeyDown={saveOnEnter}
            />
          </FocusBox>

          {/* Rows: 이름 열(space/5xl) + 남는 너비를 채우는 입력 */}
          <div className="flex flex-col gap-xs">
            <Row label="상태">
            <Select
              size="small"
              ariaLabel="상태"
              options={statusOptions}
              value={values.status}
              onChange={(status) => set({ status: status as TaskStatus })}
              // 미완료는 빈 체크박스라 값 왼쪽에 보이지 않는다 (목록의 항목에는 그대로)
              valueLeadingContent={values.status !== "not_started"}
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
                options={endTimes}
                // 항목 글자("다음 날 00:15 (9시간)")가 길어 목록은 Menu 기본 너비로, 오른쪽 끝에 맞춰 판 안에 둔다
                menuPlacement="end"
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
                <IconButton
                  variant="assistive"
                  icon="plus-fill"
                  iconClassName="opacity-[var(--opacity-52)]"
                  ariaLabel="마감 추가"
                  onClick={() => setShowDue(true)}
                />
              </div>
            )}
            </Row>
          </div>

          {/* 메모: 줄 이름 아래, 상자 없이 글자만 (포커스 때만 상자). 3줄부터 8줄까지 늘고 넘으면 안에서 스크롤 */}
          <div className="flex flex-col gap-2xs">
            <span className="typo-label-1-medium text-label-alternative">메모</span>
            <FocusBox>
              <Text
                textDisplay="wrap"
                size="40px"
                minLines={3}
                maxLines={8}
                ariaLabel="메모"
                placeholder="자세한 내용을 적어 두세요"
                value={values.memo ?? ""}
                onChange={(e) => set({ memo: e.target.value })}
              />
            </FocusBox>
          </div>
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
              <SolidButton variant="primary" onClick={save}>{mode === "create" ? "추가" : "저장"}</SolidButton>
            </div>
          }
        />
      </div>
    </Popover>
  );
}

/**
 * 글 입력(리소스 Text)을 감싸는 자리. 평소에는 아무것도 그리지 않아 글자만 보이고, 안에 포커스가 있을 때만 상자가 나타난다
 * (fill/alternative + 안쪽 1px line/neutral, radius/md). Error면 포커스와 상관없이 테두리 status/negative.
 * 글자가 줄 이름과 같은 선에서 시작하도록 상자는 좌우 space/xs만큼 바깥으로 나간다. gap: 안의 줄 사이 space/3xs (제목 · 설명)
 */
function FocusBox({ error = false, gap = false, children }: { error?: boolean; gap?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "-mx-xs flex flex-col rounded-md px-xs py-2xs ring-1 ring-inset focus-within:bg-fill-alternative",
        gap && "gap-3xs",
        error ? "ring-status-negative" : "ring-transparent focus-within:ring-line-neutral",
      )}
    >
      {children}
    </div>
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
