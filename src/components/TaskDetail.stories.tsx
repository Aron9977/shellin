import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { ALL_VARIANTS_PARAMETERS, AnchoredCell, VariantGrid, VariantSection, VariantSections, floatingDocs } from "@/stories/VariantGrid";
import { CATEGORIES, TODAY } from "@/data/sample";
import type { TaskStatus } from "@/types/task";
import { TaskDetail, type TaskDetailMode, type TaskDetailValues } from "./TaskDetail";
import { pointAnchor, type PopoverAnchor, type PopoverPlacement } from "./ui/Popover";

/**
 * Task Detail (2026-12-04, Figma에 아직 없음). 일정 상세 팝업. Mode = Edit | Create
 * Placement(코드 전용): Side(일정을 눌렀을 때 옆) | Below(우클릭 메뉴 "수정"으로 열 때 그 자리 아래)
 * 제목·설명·중요·상태·카테고리·날짜·시간(15분)·마감·메모를 고치고 저장한다. 앱에서는 일정을 누르면 그 옆에 뜬다
 * Status · Due Date · Time은 처음 값(task)의 한 부분이라 컨트롤을 따로 뒀다 (task.status · task.dueDate · task.startTime~endTime).
 *   Mode=Create면 제목에 바로 포커스가 간다. Status=Not Started면 상태 Select의 값 왼쪽에 Status Toggle이 없다.
 *   Due Date=False면 마감 줄에 + 만 보인다. Time=True면 종료 시간 목록이 시작 뒤 시각만, 길이와 함께 나온다
 */
/** 스토리 컨트롤 전용: 처음 값(task)에서 모양이 바뀌는 세 가지 */
type Args = ComponentProps<typeof TaskDetail> & {
  /** task.status */
  status: TaskStatus;
  /** task.dueDate가 있는지 */
  dueDate: boolean;
  /** task.startTime · endTime이 있는지 */
  time: boolean;
};

/** 컨트롤 값을 처음 값(task)에 얹는다 (TASK · CREATE_TASK는 meta 아래에 있다) */
function withControls(task: TaskDetailValues, { status, dueDate, time }: Pick<Args, "status" | "dueDate" | "time">): TaskDetailValues {
  return {
    ...task,
    status,
    dueDate: dueDate ? TASK.dueDate : undefined,
    startTime: time ? TASK.startTime : undefined,
    endTime: time ? TASK.endTime : undefined,
  };
}

const meta = {
  title: "Compositions/Task Detail",
  component: TaskDetail,
  argTypes: {
    mode: { name: "Mode", options: ["edit", "create"], control: { type: "radio", labels: { edit: "Edit", create: "Create" } } },
    status: {
      name: "Status",
      options: ["not_started", "in_progress", "completed"],
      control: { type: "radio", labels: { not_started: "Not Started", in_progress: "In Progress", completed: "Completed" } },
    },
    dueDate: { name: "Due Date", control: "boolean" },
    time: { name: "Time", control: "boolean" },
    task: { table: { disable: true } },
    categories: { table: { disable: true } },
    anchor: { table: { disable: true } },
    placement: { name: "Placement", options: ["side", "below"], control: { type: "radio", labels: { side: "Side", below: "Below" } } },
    onSave: { table: { disable: true } },
    onDelete: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: {
    mode: "edit",
    status: "in_progress",
    dueDate: true,
    time: true,
    placement: "side",
    anchor: pointAnchor(40, 40),
    categories: CATEGORIES,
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
  },
} satisfies Meta<Args>;

/** Edit의 처음 값 = Default의 task. Create는 앱에서처럼 날짜·카테고리만 채워진 빈 일정 */
const TASK: TaskDetailValues = meta.args.task;
const CREATE_TASK: TaskDetailValues = { title: "", status: "not_started", isStarred: false, date: TODAY, categoryId: "work" };

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
  name: "Default",
  parameters: floatingDocs(610),
  render: ({ status, dueDate, time, task, ...args }) => (
    // 팝업은 처음 값을 열릴 때 한 번만 읽는다 → 컨트롤을 바꾸면 다시 연다 (key)
    <TaskDetail
      key={[args.mode, status, dueDate, time].join()}
      {...args}
      // Create는 앱에서처럼 빈 일정(날짜·카테고리만 채워짐)으로 연다
      task={withControls(args.mode === "create" ? CREATE_TASK : task, { status, dueDate, time })}
    />
  ),
};

type Combo = { label: string; mode?: TaskDetailMode; placement?: PopoverPlacement } & Partial<Pick<Args, "status" | "dueDate" | "time">>;

/** 줄: 바꿔 보는 prop, 칸: 그 값. 적지 않은 값은 Mode=Edit, Placement=Side, Status=In Progress, Due Date=True, Time=True */
const SECTIONS: [string, Combo[]][] = [
  [
    "Mode · Placement",
    [
      { label: "Mode=Edit, Placement=Side" },
      { label: "Mode=Create, Placement=Side", mode: "create", status: "not_started", dueDate: false, time: false },
      { label: "Mode=Edit, Placement=Below", placement: "below" },
    ],
  ],
  [
    "Status",
    [
      { label: "Status=Not Started", status: "not_started" },
      { label: "Status=In Progress", status: "in_progress" },
      { label: "Status=Completed", status: "completed" },
    ],
  ],
  [
    "Due Date · Time",
    [
      { label: "Due Date=False, Time=True", dueDate: false },
      { label: "Due Date=True, Time=False", time: false },
      { label: "Due Date=False, Time=False", dueDate: false, time: false },
    ],
  ],
];

/**
 * Popover는 화면 밖 자리를 화면 안으로 끌어온다 → 스크롤해야 보이는 칸의 팝업이 지금 보이는 칸 위에 겹친다.
 * 칸이 화면에 들어왔을 때만 팝업을 그린다
 */
function inView(anchor: PopoverAnchor) {
  return anchor.top < window.innerHeight && anchor.top > -window.innerHeight && anchor.left < window.innerWidth && anchor.left > -window.innerWidth;
}

export const AllVariants: Story = {
  name: "All Variants",
  parameters: { ...ALL_VARIANTS_PARAMETERS, ...floatingDocs(2160) },
  render: () => (
    <VariantSections>
      {SECTIONS.map(([title, combos]) => (
        <VariantSection key={title} title={title}>
          <VariantGrid columns={combos.length}>
            {combos.map(({ label, mode = "edit", placement = "side", status = "in_progress", dueDate = true, time = true }) => (
              <AnchoredCell key={label} label={label} className="h-[calc(var(--size-menu-max-h)*1.5)] w-[var(--size-task-detail-w)]">
                {(anchor) =>
                  inView(anchor) && (
                    <TaskDetail
                      mode={mode}
                      placement={placement}
                      anchor={anchor}
                      categories={CATEGORIES}
                      task={withControls(mode === "edit" ? TASK : CREATE_TASK, { status, dueDate, time })}
                      onDelete={mode === "edit" ? () => {} : undefined}
                      onSave={() => {}}
                      onClose={() => {}}
                    />
                  )
                }
              </AnchoredCell>
            ))}
          </VariantGrid>
        </VariantSection>
      ))}
    </VariantSections>
  ),
};
