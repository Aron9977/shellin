"use client";

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { DatePicker, dateLabel } from "@/components/DatePicker";
import { TaskDetail, type TaskDetailValues } from "@/components/TaskDetail";
import { Divider } from "@/components/ui/Divider";
import { FavoriteToggle } from "@/components/ui/FavoriteToggle";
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

/**
 * 상태 표시: 투두리스트 체크박스(Status Toggle Small)와 같은 모양을 글자 앞에 그린다
 *   미완료 = 테두리 line/normal, 진행중 = 카테고리 색 52% + 점 세 개, 완료 = 카테고리 색 + 체크 (아이콘 14, static/white)
 *   Select 버튼 안에 들어가므로 버튼(StatusToggle)이 아니라 같은 모양의 span으로 그린다 (버튼 안 버튼 금지)
 */
function StatusMark({ status, color }: { status: TaskStatus; color: string }) {
  return (
    <span
      aria-hidden
      style={{ ["--checkbox-color" as string]: color }}
      className={cn(
        "relative flex size-checkbox-sm shrink-0 items-center justify-center rounded-sm",
        status === "not_started" && "border-checkbox border-line-normal",
        status === "completed" && "bg-[var(--checkbox-color)]",
      )}
    >
      {status === "in_progress" && <span className="absolute inset-0 rounded-sm bg-[var(--checkbox-color)] opacity-[var(--opacity-52)]" />}
      {status === "completed" && <Icon name="checkbox-check" size={14} className="relative text-static-white" />}
      {status === "in_progress" && <Icon name="dot-horizontal" size={14} className="relative text-static-white" />}
    </span>
  );
}

/** 상태 옵션: 아이콘 + 글자. text를 주지 않아 고른 값 자리(Select 버튼)에도 아이콘이 함께 보인다 */
function statusOptions(color: string): MenuItem[] {
  return (STATUSES as { value: TaskStatus; text: string }[]).map(({ value, text }) => ({
    value,
    label: (
      <span className="flex items-center gap-xs">
        <StatusMark status={value} color={color} />
        {text}
      </span>
    ),
  }));
}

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
    {
      value: "",
      text: "기본",
      label: (
        <span className="flex items-center gap-xs">
          <span aria-hidden className="size-icon-2xs shrink-0 rounded-full bg-label-assistive" />
          기본
        </span>
      ),
    },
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
 * primary(시안 B, 2026-12-06 피드백): 저장을 Figma Solid Button Variant=Primary Size=Small 모양으로
 *   primary/normal 배경, radius/lg, 좌우 space/sm, Label 2/Bold static/white, 인터랙션 static/white. (Figma의 Gradient 레이어는 그리지 않았다)
 */
const HIT =
  "interaction flex h-control-xl items-center justify-center whitespace-nowrap [--interaction-inset:var(--space-xs)_0] [--interaction-radius:var(--radius-lg)]";
const PILL = "flex h-control-md items-center justify-center rounded-lg px-sm typo-label-2-medium";
function Footer({ form, props, primary = false }: { form: Form; props: TaskDetailProposalProps; primary?: boolean }) {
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
        <button type="button" onClick={form.save} className={cn(HIT, primary && "[--interaction-color:var(--static-white)]")}>
          <span className={cn(PILL, primary ? "bg-primary-normal typo-label-2-bold text-static-white" : "border border-line-neutral text-label-neutral")}>
            {mode === "create" ? "추가" : "저장"}
          </span>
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
      <IconButton variant="assistive" icon="plus" ariaLabel="마감 추가" onClick={() => form.setShowDue(true)} />
    );
  }
  return (
    <div className="flex w-full min-w-0 items-center gap-xs">
      <DatePicker ariaLabel="마감" placeholder="마감 없음" today={form.today} value={form.values.dueDate} onChange={(d) => form.set({ dueDate: d })} />
      <IconButton variant="assistive" icon="x" ariaLabel="마감 지우기" onClick={form.clearDue} />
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
  return <TextField variant="wrap" size="40px" ariaLabel="메모" placeholder={placeholder} rows={rows} value={form.values.memo ?? ""} onChange={(e) => form.set({ memo: e.target.value })} />;
}

/**
 * 아래 줄 입력 (B): 칸·배경 없이 아래 1px 줄. 평소엔 줄 없음(투명), 포커스면 label/alternative, 오류면 status/negative
 *   팝업을 열면 제목에 포커스가 가서 제목 밑줄이 보이고, 다른 곳을 누르면 사라진다 (2026-12-06 피드백)
 * 위아래 space/2xs, 좌우 여백 없음(왼쪽 끝이 아래 속성 아이콘과 같은 선)
 */
function UnderlineInput({
  value,
  onChange,
  placeholder,
  label,
  className,
  onKeyDown,
  error,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  className: string;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  error?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <input
      ref={inputRef}
      aria-label={label}
      aria-invalid={error || undefined}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      className={cn(
        "w-full min-w-0 border-b bg-transparent py-2xs caret-label-alternative outline-none placeholder:text-label-assistive",
        error ? "border-status-negative" : "border-transparent focus:border-label-alternative",
        className,
      )}
    />
  );
}

/**
 * 메모 (B): TextField Variant=Wrap과 같은 칸(fill/alternative, radius/md, 1px line/neutral, 포커스 label/alternative, 안쪽 space/sm × space/xs)
 * 글자만 Caption 1/Regular로 — 제목(Body 1/Bold)·설명(Label 1/Regular)보다 두 단계 작게 (2026-12-06 피드백)
 * TextField Wrap은 글자 스타일이 Body 2/Regular로 정해져 있어 시안에서 같은 모양을 따로 그린다
 */
function SmallMemo({ form }: { form: Form }) {
  return (
    <textarea
      aria-label="메모"
      placeholder="메모를 입력하세요"
      rows={4}
      value={form.values.memo ?? ""}
      onChange={(e) => form.set({ memo: e.target.value })}
      className="w-full resize-none rounded-md bg-fill-alternative px-sm py-xs typo-caption-1-regular text-label-normal caret-label-alternative outline-none ring-1 ring-inset ring-line-neutral placeholder:text-label-assistive focus:ring-label-alternative"
    />
  );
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
function PropB({ icon, label, children }: { icon?: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[var(--size-control-md)] items-center justify-between gap-xs">
      <span className="flex items-center gap-xs typo-label-1-regular text-label-alternative">
        {icon && <Icon name={icon} size={16} />}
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
            <FavoriteToggle aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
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
          <TextField size="32px" ariaLabel="설명" placeholder="설명" value={values.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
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
 *   Header: 별 한 줄 → 제목 입력 → 설명 입력 (따로 된 두 입력, 사이 space/xs)
 *     아래 줄 입력(구글 캘린더처럼): 칸 없이 아래 1px 줄 line/neutral, 포커스 label/alternative. 열면 제목에 커서(글 끝)
 *     제목 Body 1/Bold label/strong, 설명 Label 1/Regular label/alternative "설명을 입력하세요"
 *     (2026-12-06 수정: 제목 Headline/Bold → Body 1/Bold, 제목-설명 간격 줄임, 칸 → 아래 줄)
 *   속성 두 묶음, 사이 Divider (2026-12-06 피드백)
 *     [상태·카테고리] 이름(Label 1/Regular label/alternative) | 값. 아이콘 없음 — 드롭다운 값에 이미 체크박스 모양·색 칩이 있어서
 *       상태: 드롭다운 값·목록에 투두리스트 체크박스 모양(미완료·진행중·완료, 카테고리 색)
 *       카테고리: 드롭다운 값·목록에 색 칩 size-icon-2xs + 이름
 *     [날짜·시간·마감] 아이콘 16(label/alternative) + 이름 | 값. 날짜 calendar / 시간 clock / 마감 bell
 *     줄 사이 space/2xs, 이름 칸은 남는 너비
 *   메모: Wrap 칸, 글자 Caption 1/Regular, "메모를 입력하세요". 위 구분선 없음
 */
export function TaskDetailProposalB(props: TaskDetailProposalProps) {
  const form = useDetailForm(props);
  const { values, set } = form;
  // 상태 아이콘 색 = 투두리스트 체크박스처럼 카테고리 색 (기본이면 primary/normal)
  const categoryColor = form.category ? `var(--${form.category.color})` : "var(--primary-normal)";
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
            <FavoriteToggle aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
          </div>
          {/* 제목·설명: 따로 된 입력 두 줄. 칸 없이 아래 줄(1px)만 — 열자마자 고칠 수 있게 보이고 제목에 커서 */}
          <UnderlineInput
            inputRef={titleRef}
            label="제목"
            placeholder="제목"
            error={form.titleError}
            value={values.title}
            onChange={(title) => {
              set({ title });
              if (title.trim()) form.setTitleError(false);
            }}
            onKeyDown={enterSaves(form)}
            className="typo-body-1-bold text-label-strong"
          />
          <UnderlineInput
            label="설명"
            placeholder="설명을 입력하세요"
            value={values.description ?? ""}
            onChange={(description) => set({ description })}
            className="typo-label-1-regular text-label-alternative"
          />
        </div>
        <div className="flex flex-col gap-2xs px-md pb-sm">
          <PropB label="상태">
            <Select size="small" ariaLabel="상태" options={statusOptions(categoryColor)} value={values.status} onChange={(s) => set({ status: s as TaskStatus })} />
          </PropB>
          <PropB label="카테고리">
            {/* 옵션에 text를 주지 않아 고른 값 자리에도 색 칩 + 이름이 보인다 */}
            <Select size="small" ariaLabel="카테고리" options={form.categoryOptions.map(({ text: _t, ...o }) => (void _t, o))} value={values.categoryId ?? ""} onChange={(id) => set({ categoryId: id || undefined })} />
          </PropB>
        </div>
        <Divider />
        <div className="flex flex-col gap-2xs px-md pt-sm pb-sm">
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
          <SmallMemo form={form} />
        </div>
        <Footer form={form} props={props} primary />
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
            <FavoriteToggle aria-label="중요" active={values.isStarred} onActiveChange={(isStarred) => set({ isStarred })} />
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
            <TextField size="32px" ariaLabel="설명" placeholder="설명" value={values.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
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
