import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다 (섞으면 다시 그릴 때 오류)
import { useArgs, useState } from "storybook/preview-api";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { addDays } from "@/lib/schedule";
import { NEXT_STATUS } from "@/lib/tasks";
import { DragHarness } from "../../.storybook/DragHarness";
import { TodayPanel } from "./TodayPanel";

/**
 * Figma: Today Panel (24:52563). Scroll = True | False. 보고 있는 날짜가 오늘이면 "오늘" 버튼이 Disable
 * 스토리에서도 앱처럼 동작한다:
 *   - 맨 위 "기본" 그룹(카테고리 없는 일정)은 비어 있어도 늘 보인다
 *   - 순서는 자유, 완료한 일정만 카테고리 맨 아래로 부드럽게 내려간다
 *   - 체크박스: 미완료 → 진행중 → 완료 → 미완료. 별: 중요 표시 켜고 끄기
 *   - 행을 끌어 순서·카테고리 바꾸기: 놓을 자리는 회색 칸(Today Row Empty). 다른 그룹에 놓으면 카테고리(체크박스 색)도 바뀐다
 *   - Option(Mac)·Alt(Windows)를 누른 채 끌어 놓으면 복사 (원래 일정은 그대로)
 *   - 이전/다음/오늘로 날짜 이동 (바뀔 때 움직임 없음). 올해가 아니면 헤더 앞에 연도
 *   - 목록을 내리면 Scroll=True: 헤더 아래 Shadow, 헤더 선 그라데이션, 헤더 빛(16→52%), 스크롤 바. 아래에 더 있으면 아래 페이드
 */
/** empty: 스토리에서 이 날짜의 일정을 비워 빈 상태를 보는 스위치 (Today Panel의 prop이 아니라 tasks를 빈 배열로 넘긴다) */
type Args = ComponentProps<typeof TodayPanel> & { empty?: boolean; noCategories?: boolean };

const meta = {
  title: "Compositions/Today Panel",
  component: TodayPanel,
  argTypes: {
    date: { name: "보고 있는 날짜", control: "text" },
    today: { name: "오늘", control: "text" },
    scroll: {
      name: "Scroll",
      options: [undefined, false, true],
      control: { type: "radio", labels: { undefined: "자동 (목록 스크롤)", false: "False", true: "True" } },
    },
    empty: { name: "Empty (이 날짜에 일정 없음)", control: "boolean" },
    noCategories: { name: "No Categories (추가한 카테고리 없음)", control: "boolean" },
    addCategory: { name: "Add Category (새 카테고리 추가 버튼)", control: "boolean" },
    onAddCategory: { table: { disable: true } },
    fluid: { name: "Fluid (남는 가로를 채움: 타임블록을 숨긴 좁은 화면)", control: "boolean" },
    categories: { table: { disable: true } },
    tasks: { table: { disable: true } },
    onPrev: { table: { disable: true } },
    onNext: { table: { disable: true } },
    onToday: { table: { disable: true } },
    onStatusClick: { table: { disable: true } },
    onToggleStar: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { date: TODAY, today: TODAY, empty: false, noCategories: false, addCategory: false, fluid: false, categories: CATEGORIES, tasks: [] },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [{ date, empty, noCategories }, updateArgs] = useArgs<typeof args>();
    const { empty: _empty, noCategories: _noCategories, ...panelArgs } = args;
    void _empty;
    void _noCategories;
    const [tasks, setTasks] = useState(SAMPLE_TASKS);
    const update = (id: string, change: (t: (typeof tasks)[number]) => Partial<(typeof tasks)[number]>) =>
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...change(t) } : t)));
    return (
      <DragHarness setTasks={setTasks} todayDate={date}>
      {/* Fluid: 놓인 곳의 가로를 채운다 (스토리 틀은 홈 너비의 절반) */}
      <div className={args.fluid ? "flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-[calc(var(--layout-home-width)/2)]" : "h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]"}>
        <TodayPanel
          {...panelArgs}
          // No Categories: 사용자가 카테고리를 모두 지운 경우 ("기본" 그룹만 남는다)
          categories={noCategories ? [] : args.categories}
          // Empty: 이 날짜의 일정을 비워 빈 상태를 본다
          tasks={empty ? [] : tasks.filter((t) => t.date === date)}
          onPrev={() => updateArgs({ date: addDays(date, -1) })}
          onNext={() => updateArgs({ date: addDays(date, 1) })}
          onToday={() => updateArgs({ date: args.today })}
          onStatusClick={(id) => update(id, (t) => ({ status: NEXT_STATUS[t.status] }))}
          onToggleStar={(id) => update(id, (t) => ({ isStarred: !t.isStarred }))}
        />
      </div>
      </DragHarness>
    );
  },
};

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[false, true].map((scroll) => (
        <VariantCell key={String(scroll)} label={`Scroll=${scroll ? "True" : "False"}`}>
          <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
            <TodayPanel date={TODAY} today={TODAY} scroll={scroll} categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
          </div>
        </VariantCell>
      ))}
      <VariantCell label="Scroll=False, Empty (일정 없음, 카테고리가 있어 안내 문구 없음)">
        <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
          <TodayPanel date={TODAY} today={TODAY} scroll={false} categories={CATEGORIES} tasks={[]} />
        </div>
      </VariantCell>
      <VariantCell label="Scroll=False, Empty, No Categories, Add Category=True (일정도 카테고리도 없음)">
        <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
          <TodayPanel date={TODAY} today={TODAY} scroll={false} addCategory categories={[]} tasks={[]} />
        </div>
      </VariantCell>
      <VariantCell label="Scroll=False, Add Category=True (직접 더한 카테고리가 없을 때)">
        <div className="h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)]">
          <TodayPanel date={TODAY} today={TODAY} scroll={false} addCategory categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
        </div>
      </VariantCell>
      <VariantCell label="Scroll=False, Fluid=True (타임블록을 숨긴 좁은 화면: 남는 가로를 채움)">
        <div className="flex h-[calc(var(--layout-home-height)-var(--layout-panel-gap)*2)] w-[calc(var(--layout-home-width)/2)]">
          <TodayPanel date={TODAY} today={TODAY} scroll={false} fluid categories={CATEGORIES} tasks={SAMPLE_TASKS.filter((t) => t.date === TODAY)} />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
