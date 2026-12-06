"use client";

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { DatePicker, dateLabel } from "@/components/DatePicker";
import { TaskDetail, type TaskDetailValues } from "@/components/TaskDetail";
import { Divider } from "@/components/ui/Divider";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { Icon, type IconName } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import type { MenuItem } from "@/components/ui/Menu";
import { Popover } from "@/components/ui/Popover";
import { Select } from "@/components/ui/Select";
import { TextButton } from "@/components/ui/TextButton";
import { TextField } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";
import { formatTime, fromMinutes, newBlockMinutes, SLOT_MINUTES, toMinutes } from "@/lib/schedule";
import type { TaskStatus } from "@/types/task";

/**
 * Task Detail(일정 상세 팝업) 디자인 시안 A·B·C — Storybook 비교용 (2026-12-06)
 * 실제 TaskDetail·스토리는 건드리지 않는다. props·동작은 TaskDetail과 같다 (ComponentProps<typeof TaskDetail>).
 * 사용자가 정한 것은 세 시안 모두 지킨다 (2026-12-04~05):
 *   중요(별)는 제목 위 한 줄, 상태는 Select, 마감은 + 를 눌러야 열리고 옆 X로 지움, 메모는 늘 열림, 아래 삭제·취소·저장
 */
export type TaskDetailProposalProps = ComponentProps<typeof TaskDetail>;

/* ───────────── 공통: 값 다루기 (TaskDetail과 같은 규칙) ───────────── */
const STATUSES: MenuItem[] = (
  [
    ["not_started", "미완료"],
    ["in_progress", "진행중"],
    ["completed", "완료"],
  ] as [TaskStatus, string][]
).map(([value, label]) => ({ value, label, text: label }));

const NO_TIME = "";
const TIMES: MenuItem[] = (() => {
  const options: MenuItem[] = [{ value: NO_TIME, label: "없음", text: "없음" }];
  for (let m = 0; m < 24 * 60; m += SLOT_MINUTES) {
    const time = fromMinutes(m);
    options.push({ value: time, label: formatTime(time), text: formatTime(time) });
  }
  return options;
})();

function useDetailForm({ task, categories, onSave, today = new Date().toLocaleDateString("sv-SE") }: TaskDetailProposalProps) {
  const [values, setValues] = useState<TaskDetailValues>(task);
  const [titleError, setTitleError] = useState(false);
  const [showDue, setShowDue] = useState(Boolean(task.dueDate));
  const set = (patch: Partial<TaskDetailValues>) => setValues((v) => ({ ...v, ...patch }));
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
  const setDate = (date?: string) => set(date ? { date } : { date: undefined, startTime: undefined, endTime: undefined });
  const setStart = (start: string) => {
    if (!start) return set({ startTime: undefined, endTime: undefined });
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
    if (!title) return setTitleError(true);
    const clean = (text?: string) => text?.trim() || undefined;
    onSave?.({ ...values, title, description: clean(values.description), memo: clean(values.memo), dueDate: values.dueDate || undefined });
  };
  const clearDue = () => {
    set({ dueDate: undefined });
    setShowDue(false);
  };
  const category = categories.find((c) => c.id === values.categoryId);
  return { today, values, set, titleError, setTitleError, showDue, setShowDue, clearDue, categoryOptions, category, setDate, setStart, setEnd, save };
}
type Form = ReturnType<typeof useDetailForm>;

/** ⌘/Ctrl+Enter 저장 */
const saveKey = (form: Form) => (e: KeyboardEvent) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    form.save();
  }
};
const enterSaves = (form: Form) => (e: KeyboardEvent) => {
  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
    e.preventDefault();
    form.save();
  }
};

/**
 * 아래 버튼 줄: 위 hairline line/alternative, 좌우 space/sm. 왼쪽 삭제(빨간 글자), 오른쪽 취소(글자)·저장(Solid Button 모양)
 * 지금 Task Detail은 Resource/Action Area + Solid Button(높이 32)이라 누르는 영역이 32다.
 * 시안은 보이는 모양은 그대로(32) 두고 누르는 영역만 --size-control-xl(48)로 넓힌다 (기준: 44 이상)
 */
const HIT =
  "interaction flex h-control-xl items-center justify-center whitespace-nowrap [--interaction-inset:var(--space-xs)_0] [--interaction-radius:var(--radius-lg)]";
const PILL = "flex h-control-md items-center justify-center rounded-lg px-sm typo-label-2-medium";
function Footer({ form, props }: { form: Form; props: TaskDetailProposalProps }) {
  const { mode = "edit", onDelete, onClose } = props;
  return (
    <div className="flex items-center justify-between rounded-b-lg border-t border-line-alternative px-sm">
      <div>
        {mode === "edit" && onDelete && (
          <button type="button" onClick={onDelete} className={HIT}>
            <span className={cn(PILL, "text-status-negative")}>삭제</span>
          </button>
        )}
      </div>
      <div className="flex items-center gap-2xs">
        <button type="button" onClick={onClose} className={HIT}>
          <span className={cn(PILL, "text-label-neutral")}>취소</span>
        </button>
        <button type="button" onClick={form.save} className={HIT}>
          <span className={cn(PILL, "border border-line-neutral text-label-neutral")}>{mode === "create" ? "추가" : "저장"}</span>
        </button>
      </div>
    </div>
  );
}

/** 마감: 값이 없으면 +, 있으면 Date Picker + X (사용자 결정 2026-12-05) */
function DueField({ form, addLabel }: { form: Form; addLabel?: ReactNode }) {
  if (!form.showDue) {
    return addLabel ? (
      <TextButton variant="assistive" leadingIcon="plus" onClick={() => form.setShowDue(true)}>
        {addLabel}
      </TextButton>
    ) : (
      <IconButton variant="assistive" icon="plus" label="마감 추가" onClick={() => form.setShowDue(true)} />
    );
  }
  return (
    <div className="flex w-full min-w-0 items-center gap-xs">
      <DatePicker ariaLabel="마감" placeholder="마감 없음" today={form.today} value={form.values.dueDate} onChange={(d) => form.set({ dueDate: d })} />
      <IconButton variant="assistive" icon="x" label="마감 지우기" onClick={form.clearDue} />
    </div>
  );
}

function TimeRange({ form }: { form: Form }) {
  return (
    <div className="flex w-full min-w-0 items-center gap-2xs">
      <Select size="small" ariaLabel="시작 시간" searchTab disable={!form.values.date} options={TIMES} value={form.values.startTime ?? NO_TIME} onChange={form.setStart} />
      <span className="typo-label-1-regular text-label-alternative">–</span>
      <Select size="small" ariaLabel="종료 시간" searchTab disable={!form.values.date} options={TIMES} value={form.values.endTime ?? NO_TIME} onChange={form.setEnd} />
    </div>
  );
}

function Memo({ form, rows = 3, placeholder = "메모" }: { form: Form; rows?: number; placeholder?: string }) {
  return <TextField variant="wrap" size="40px" label="메모" placeholder={placeholder} rows={rows} value={form.values.memo ?? ""} onChange={(e) => form.set({ memo: e.target.value })} />;
}

/** 제목·설명을 칸 없이 글자로 (B·C): 마우스를 올리거나 입력 중이면 fill/alternative 배경 */
function PlainInput({
  value,
  onChange,
  placeholder,
  label,
  className,
  onKeyDown,
  autoFocus,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  className: string;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
  error?: boolean;
}) {
  return (
    <input
      aria-label={label}
      aria-invalid={error || undefined}
      autoFocus={autoFocus}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      className={cn(
        "-mx-xs w-[calc(100%+var(--space-xs)*2)] min-w-0 rounded-md bg-transparent px-xs py-2xs outline-none placeholder:text-label-assistive hover:bg-fill-alternative focus:bg-fill-alternative",
        error && "ring-1 ring-inset ring-status-negative",
        className,
      )}
    />
  );
}

/** A: 이름 + 오른쪽 입력 한 줄 */
function RowA({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-xs">
      <span className="typo-label-1-regular text-label-alternative">{label}</span>
      <div className="flex w-[var(--size-task-detail-field)] shrink-0 items-center">{children}</div>
    </div>
  );
}

/** B: 아이콘 + 이름 | 값 */
function PropB({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[var(--size-control-md)] items-center justify-between gap-xs">
      <span className="flex items-center gap-xs typo-label-1-regular text-label-alternative">
        <Icon name={icon} size={16} />
        {label}
      </span>
      <div className="flex w-[var(--size-task-detail-field)] shrink-0 items-center">{children}</div>
    </div>
  );
}

/** C: 위 이름, 아래 입력 */
function FieldC({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-xs", wide && "col-span-2")}>
      <span className="typo-label-1-medium text-label-neutral">{label}</span>
      <div className="flex min-h-[var(--size-control-md)] min-w-0 items-center">{children}</div>
    </div>
  );
}

/* ───────────── 시안 A: 정돈 — 지금 구조(이름 줄 + 오른쪽 입력) 유지, 묶음과 위계만 ───────────── */
/**
 *   Header: 별 한 줄 → 제목(칸 없는 글자, Headline/Medium label/strong: 투두리스트·타임블록 패널 제목과 같은 스타일) → 설명 TextField 32px. 사이 space/xs
 *   묶음 3개를 Divider로 나눈다: [상태·카테고리] / [날짜·시간·마감] / [메모]. 묶음 안 줄 사이 space/xs, 묶음 위아래 space/sm
 *   줄: 이름(Label 1/Regular label/alternative) + 오른쪽 입력(--size-task-detail-field). 지금은 Label 1/Medium이라 값보다 이름이 셌다
 */
export function TaskDetailProposalA(props: TaskDetailProposalProps) {
  const form = useDetailForm(props);
  const { values, set } = form;
  return (
    <Popover anchor={props.anchor} placement={props.placement ?? "side"} onClose={props.onClose} ariaLabel={props.mode === "create" ? "새 일정" : "일정 상세"}>
      <div onKeyDown={saveKey(form)} className="flex w-[var(--size-task-detail-w)] flex-col">
        <div className="flex flex-col gap-xs px-md pt-md pb-sm">
          <div className="flex items-center">
            <FavoriteButton aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
          </div>
          <PlainInput
            label="제목"
            placeholder="제목"
            autoFocus
            error={form.titleError}
            value={values.title}
            onChange={(title) => {
              set({ title });
              if (title.trim()) form.setTitleError(false);
            }}
            onKeyDown={enterSaves(form)}
            className="typo-headline-medium text-label-strong"
          />
          <TextField size="32px" label="설명" placeholder="설명" value={values.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
        </div>
        <Divider />
        <div className="flex flex-col gap-xs px-md py-sm">
          <RowA label="상태">
            <Select size="small" ariaLabel="상태" options={STATUSES} value={values.status} onChange={(s) => set({ status: s as TaskStatus })} />
          </RowA>
          <RowA label="카테고리">
            <Select size="small" ariaLabel="카테고리" options={form.categoryOptions} value={values.categoryId ?? ""} onChange={(id) => set({ categoryId: id || undefined })} />
          </RowA>
        </div>
        <Divider />
        <div className="flex flex-col gap-xs px-md py-sm">
          <RowA label="날짜">
            <DatePicker ariaLabel="날짜" placeholder="날짜 없음 (인박스)" today={form.today} value={values.date} onChange={form.setDate} />
          </RowA>
          <RowA label="시간">
            <TimeRange form={form} />
          </RowA>
          <RowA label="마감">
            <DueField form={form} />
          </RowA>
        </div>
        <Divider />
        <div className="px-md pt-sm pb-md">
          <Memo form={form} />
        </div>
        <Footer form={form} props={props} />
      </div>
    </Popover>
  );
}

/* ───────────── 시안 B: 속성 목록 — 제목은 글자로, 값은 아이콘 + 이름 + 값 줄 (Linear·Notion·Apple 캘린더) ───────────── */
/**
 *   Header: 별 한 줄 → 제목·설명 입력 칸(space/xs 아래)
 *     열자마자 켜진 입력 칸: fill/alternative, radius/md, 1px ring line/neutral(포커스 label/alternative, 오류 status/negative), 안쪽 space/sm × space/xs
 *     칸 안 두 줄(사이 space/3xs): 제목 Body 1/Bold label/strong(제목에 커서, 글 끝), 설명 Label 1/Regular label/alternative "설명을 입력하세요"
 *     (2026-12-06 수정: 제목 Headline/Bold → Body 1/Bold로 한 단계 낮추고, 제목-설명 간격을 줄였다)
 *   속성 줄: 아이콘 16(label/alternative) + 이름(Label 1/Regular label/alternative) | 값. 줄 사이 space/2xs, 이름 칸은 남는 너비
 *     상태 check / 카테고리 grid(드롭다운 왼쪽에 고른 카테고리 색 칩 size-icon-2xs) / 날짜 calendar / 시간 clock / 마감 bell
 *   메모: TextField Wrap, "메모를 입력하세요". 위 구분선 없음(칸 테두리 하나만)
 */
export function TaskDetailProposalB(props: TaskDetailProposalProps) {
  const form = useDetailForm(props);
  const { values, set } = form;
  // 열자마자 제목에 커서(글 끝). Popover는 자리를 잡기 전까지 invisible이라 autoFocus가 먹지 않는다 → 보이면 그때 포커스
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let frame = 0;
    const tryFocus = () => {
      const el = titleRef.current;
      if (el && getComputedStyle(el).visibility === "visible") {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      } else frame = requestAnimationFrame(tryFocus);
    };
    frame = requestAnimationFrame(tryFocus);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Popover anchor={props.anchor} placement={props.placement ?? "side"} onClose={props.onClose} ariaLabel={props.mode === "create" ? "새 일정" : "일정 상세"}>
      <div onKeyDown={saveKey(form)} className="flex w-[var(--size-task-detail-w)] flex-col">
        <div className="flex flex-col gap-xs px-md pt-md pb-sm">
          <div className="flex items-center">
            <FavoriteButton aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
          </div>
          {/* 제목·설명: 열자마자 입력칸이 켜진 상태(제목에 커서). 한 칸 안에 두 줄, 테두리는 1px */}
          <label
            className={cn(
              "flex flex-col gap-3xs rounded-md bg-fill-alternative px-sm py-xs ring-1 ring-inset",
              form.titleError ? "ring-status-negative" : "ring-line-neutral focus-within:ring-label-alternative",
            )}
          >
            <input
              ref={titleRef}
              aria-label="제목"
              aria-invalid={form.titleError || undefined}
              placeholder="제목"
              value={values.title}
              onChange={(e) => {
                set({ title: e.target.value });
                if (e.target.value.trim()) form.setTitleError(false);
              }}
              onKeyDown={enterSaves(form)}
              className="min-w-0 bg-transparent typo-body-1-bold text-label-strong caret-label-alternative outline-none placeholder:text-label-assistive"
            />
            <input
              aria-label="설명"
              placeholder="설명을 입력하세요"
              value={values.description ?? ""}
              onChange={(e) => set({ description: e.target.value })}
              className="min-w-0 bg-transparent typo-label-1-regular text-label-alternative caret-label-alternative outline-none placeholder:text-label-assistive"
            />
          </label>
        </div>
        <div className="flex flex-col gap-2xs px-md pb-sm">
          <PropB icon="check" label="상태">
            <Select size="small" ariaLabel="상태" options={STATUSES} value={values.status} onChange={(s) => set({ status: s as TaskStatus })} />
          </PropB>
          <PropB icon="grid" label="카테고리">
            {/* 고른 카테고리의 색 칩 (기본이면 label/assistive) */}
            <div className="flex w-full min-w-0 items-center gap-xs">
              <span
                aria-hidden
                className="size-icon-2xs shrink-0 rounded-full"
                style={{ backgroundColor: form.category ? `var(--${form.category.color})` : "var(--label-assistive)" }}
              />
              <Select size="small" ariaLabel="카테고리" options={form.categoryOptions} value={values.categoryId ?? ""} onChange={(id) => set({ categoryId: id || undefined })} />
            </div>
          </PropB>
          <PropB icon="calendar" label="날짜">
            <DatePicker ariaLabel="날짜" placeholder="날짜 없음 (인박스)" today={form.today} value={values.date} onChange={form.setDate} />
          </PropB>
          <PropB icon="clock" label="시간">
            <TimeRange form={form} />
          </PropB>
          <PropB icon="bell" label="마감">
            <DueField form={form} />
          </PropB>
        </div>
        <div className="px-md pt-2xs pb-md">
          <Memo form={form} placeholder="메모를 입력하세요" />
        </div>
        <Footer form={form} props={props} />
      </div>
    </Popover>
  );
}

/* ───────────── 시안 C: 요약 + 2열 폼 — 제목 아래 한 줄 요약, 이름은 입력 위에 (Google 캘린더·Todoist) ───────────── */
/**
 *   Header: 별 한 줄 → 제목(칸 없는 글자, Headline/Bold) → 요약 한 줄(카테고리 색 점 + 카테고리 · 날짜 · 시간, Caption 1/Regular label/alternative)
 *     요약은 아래 값을 바꾸면 바로 따라 바뀐다 (캘린더 앱처럼 한눈에 "언제·어디"를 읽게)
 *     → 설명 TextField 32px
 *   2열 폼(사이 space/xs × space/sm): 칸마다 위에 이름 + 입력. 이름은 디자인 시스템 Select의 Heading과 같은 모양(Label 1/Medium label/neutral, 아래 space/xs)
 *     [상태 | 카테고리] [날짜 | 마감] [시간(두 칸 차지)]
 *   마감이 없으면 "+ 마감 추가" Text Button (이름이 위에 있어 + 아이콘만으로는 무엇인지 덜 보여서)
 */
export function TaskDetailProposalC(props: TaskDetailProposalProps) {
  const form = useDetailForm(props);
  const { values, set } = form;
  const summary = [
    form.category?.name ?? "기본",
    values.date ? dateLabel(values.date, form.today) : "인박스",
    values.startTime && values.endTime ? `${formatTime(values.startTime)}–${formatTime(values.endTime)}` : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Popover anchor={props.anchor} placement={props.placement ?? "side"} onClose={props.onClose} ariaLabel={props.mode === "create" ? "새 일정" : "일정 상세"}>
      <div onKeyDown={saveKey(form)} className="flex w-[var(--size-task-detail-w)] flex-col">
        <div className="flex flex-col gap-2xs px-md pt-md pb-sm">
          <div className="flex items-center pb-2xs">
            <FavoriteButton aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
          </div>
          <PlainInput
            label="제목"
            placeholder="제목"
            autoFocus
            error={form.titleError}
            value={values.title}
            onChange={(title) => {
              set({ title });
              if (title.trim()) form.setTitleError(false);
            }}
            onKeyDown={enterSaves(form)}
            className="typo-headline-bold text-label-strong"
          />
          <p className="flex items-center gap-2xs typo-caption-1-regular text-label-alternative">
            <span aria-hidden className="size-icon-2xs shrink-0 rounded-full" style={{ backgroundColor: form.category ? `var(--${form.category.color})` : "var(--label-assistive)" }} />
            {summary}
          </p>
          <div className="pt-2xs">
            <TextField size="32px" label="설명" placeholder="설명" value={values.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-xs gap-y-sm px-md pb-md">
          <FieldC label="상태">
            <Select size="small" ariaLabel="상태" options={STATUSES} value={values.status} onChange={(s) => set({ status: s as TaskStatus })} />
          </FieldC>
          <FieldC label="카테고리">
            <Select size="small" ariaLabel="카테고리" options={form.categoryOptions} value={values.categoryId ?? ""} onChange={(id) => set({ categoryId: id || undefined })} />
          </FieldC>
          <FieldC label="날짜">
            <DatePicker ariaLabel="날짜" placeholder="없음 (인박스)" today={form.today} value={values.date} onChange={form.setDate} />
          </FieldC>
          <FieldC label="마감">
            <DueField form={form} addLabel="마감 추가" />
          </FieldC>
          <FieldC label="시간" wide>
            <TimeRange form={form} />
          </FieldC>
          <FieldC label="메모" wide>
            <Memo form={form} />
          </FieldC>
        </div>
        <Footer form={form} props={props} />
      </div>
    </Popover>
  );
}
