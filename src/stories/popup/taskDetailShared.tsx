import { useEffect, useState, type ComponentType } from "react";
import { Home as HomePage } from "@/app/Home";
import { TaskDetail } from "@/components/TaskDetail";
import { elementAnchor, pointAnchor, type PopoverAnchor } from "@/components/ui/Popover";
import { CATEGORIES, TODAY } from "@/data/sample";
import { useTaskStore } from "@/lib/task-store";
import type { TaskDetailProposalProps } from "./TaskDetailProposals";

/** 시안 스토리 공통 데이터 (TaskDetail 스토리와 같은 일정) */
export const detailArgs: TaskDetailProposalProps = {
  mode: "edit",
  anchor: pointAnchor(24, 24),
  categories: CATEGORIES,
  today: TODAY,
  onDelete: () => {},
  task: {
    title: "인터랙션 과제 발표 준비",
    description: "발표 자료와 시연 준비",
    categoryId: "study",
    status: "in_progress",
    isStarred: true,
    date: TODAY,
    startTime: "15:15",
    endTime: "16:30",
    dueDate: "2026-10-24",
    memo: "시연 영상 백업해 두기\n질문 예상 3개",
  },
};
export const createArgs: Partial<TaskDetailProposalProps> = {
  mode: "create",
  task: { title: "", status: "not_started", isStarred: false, date: TODAY, categoryId: "work" },
};

/** 홈 화면 위에: 투두리스트의 "인터랙션 과제 발표 준비" 행 옆에 시안을 띄운다 (실제 팝업이 뜨는 자리) */
export function InHome({ Detail }: { Detail: ComponentType<TaskDetailProposalProps> }) {
  const { tasks, categories, today } = useTaskStore();
  const [anchor, setAnchor] = useState<PopoverAnchor | null>(null);
  const task = tasks.find((t) => t.title === "인터랙션 과제 발표 준비");
  useEffect(() => {
    const timer = setTimeout(() => {
      const row = Array.from(document.querySelectorAll("main section *")).find(
        (el) => el.children.length === 0 && el.textContent === "인터랙션 과제 발표 준비",
      );
      // 행 전체(너비가 넓은 조상)를 기준으로 오른쪽에 띄운다
      let target = row?.parentElement ?? null;
      // 행 = 너비가 투두리스트 한 줄(대략 패널 너비)인 첫 조상
      while (target && target.getBoundingClientRect().width < 280) target = target.parentElement;
      if (target && target.getBoundingClientRect().width > 420) target = null;
      if (target) setAnchor(elementAnchor(target));
    }, 400);
    return () => clearTimeout(timer);
  }, []);
  const values = task ? (({ id: _id, ...rest }) => (void _id, rest))(task) : undefined;
  return (
    <div className="h-[var(--layout-home-height)] w-[var(--layout-home-width)]">
      <HomePage />
      {anchor && values && <Detail mode="edit" task={values} categories={categories} today={today} anchor={anchor} onClose={() => setAnchor(null)} onDelete={() => {}} />}
    </div>
  );
}

/** 지금 TaskDetail과 시안 A·B·C를 나란히 (각자 다른 자리에 띄운다) */
export function CompareDetails({ columns, args }: { columns: [string, ComponentType<TaskDetailProposalProps>][]; args: TaskDetailProposalProps }) {
  const [x, setX] = useState<number[]>([]);
  useEffect(() => {
    // 판 너비(--size-task-detail-w) + space/xl 간격으로 줄 세운다
    const css = getComputedStyle(document.documentElement);
    const w = parseFloat(css.getPropertyValue("--size-task-detail-w"));
    const gap = parseFloat(css.getPropertyValue("--space-xl"));
    setX(columns.map((_, i) => gap + i * (w + gap)));
  }, [columns]);
  return (
    <div>
      {columns.map(([label], i) => (
        <span key={label} className="absolute top-xs typo-label-1-medium text-label-alternative" style={{ left: x[i] }}>
          {label}
        </span>
      ))}
      {x.length > 0 &&
        columns.map(([label, Detail], i) => <Detail key={label} {...args} anchor={pointAnchor(x[i], 40)} placement="below" />)}
    </div>
  );
}

export const CURRENT: [string, ComponentType<TaskDetailProposalProps>] = ["지금 (Task Detail)", TaskDetail];
