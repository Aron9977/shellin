import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, floatingDocs } from "@/stories/VariantGrid";
import { CATEGORIES, SAMPLE_TASKS, TODAY } from "@/data/sample";
import { TaskSearch } from "./TaskSearch";

/**
 * Task Search (2026-12-14, Figma에 아직 없음 → 코드 먼저). 전체 일정 검색 팝업: 화면 가운데에 뜨는 판 + 뒤 Dimmer.
 * 검색창에 적으면 제목·설명에 검색어가 든 일정(인박스·투두리스트·타임블록 모두)이 아래에 나온다. 검색어가 나온 글자는 파란색.
 * ↑↓로 행을 옮기고 Enter로 고른다. Esc나 Dimmer를 누르면 닫힌다(스토리에서는 닫히지 않는다).
 * Query: 검색어. 비우면 안내 문구, 맞는 일정이 없으면 Empty View(No Result)
 */
const meta = {
  title: "Compositions/Task Search",
  component: TaskSearch,
  argTypes: {
    query: { name: "Query", control: "text" },
    tasks: { table: { disable: true } },
    categories: { table: { disable: true } },
    today: { table: { disable: true } },
    onQueryChange: { table: { disable: true } },
    onSelect: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  args: {
    query: "정리",
    tasks: SAMPLE_TASKS,
    categories: CATEGORIES,
    today: TODAY,
    onSelect: () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof TaskSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  // 화면 기준 위치(fixed)라 Docs에서는 따로 틀에 넣는다
  parameters: floatingDocs(720),
  render: function Render(args) {
    // 검색창에 적은 글이 Query 컨트롤에도 보이게 한다
    const [{ query }, updateArgs] = useArgs<typeof args>();
    return <TaskSearch {...args} query={query ?? ""} onQueryChange={(next) => updateArgs({ query: next })} />;
  },
};

/** 칸: 검색어의 세 경우 */
const CELLS: [string, string][] = [
  ["Query 없음", ""],
  ["결과 있음 (Query=정리)", "정리"],
  ["결과 없음 (Query=없는 일정)", "없는 일정"],
];

/**
 * 판은 화면 기준(fixed)으로 뜬다 → 칸마다 transform이 있는 상자에 가둬 그 상자를 화면처럼 쓴다.
 * 상자 크기는 판 너비 × 목록 최대 높이의 두 배쯤(위 1/5 + 검색창 + 목록)이 들어가게 잡았다
 */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: (args) => (
    <VariantGrid columns={1}>
      {CELLS.map(([label, query]) => (
        <VariantCell key={label} label={label}>
          <div className="relative h-[var(--layout-home-height)] w-[var(--layout-home-width)] transform-gpu overflow-clip rounded-lg">
            <TaskSearch {...args} query={query} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
