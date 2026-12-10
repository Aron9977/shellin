import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useArgs } from "storybook/preview-api";
import { CheckboxItem } from "./CheckboxItem";
import { ColorSwatch } from "./ColorSwatch";
import { Menu } from "./Menu";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Figma: Menu (363:82266). Variant=Normal, Cell Padding=8px | 12px (항목 한 칸의 위아래 여백. 리소스 Content의 Vertical Padding).
 * 리소스: Content (항목 한 칸), Action Area (아래 버튼 줄)
 * Action Area: 켜면 목록 아래에 버튼 줄이 생긴다. 안은 슬롯(Leading·Trailing Content)이라 쓰는 곳에서 원하는 액션을 넣는다 (컨트롤에서 몇 가지를 골라 본다)
 * Scroll Bar는 컨트롤이 없다: 항목이 넘치면(최대 높이 400) 알아서 생기고, 목록을 스크롤하면 보인다
 * Variant=Radio·Checkbox는 Figma에서 아직 빈 시안(10% 투명, 라디오·체크박스 없음)이라 만들지 않았다.
 * 항목 Caption: 설정 Select 옵션의 "기본" 같은 보조 글자 (Resource/Content Caption)
 * 항목을 누르거나 ↑↓·Enter로 고르면 Active(파란 글자 + 체크)가 바뀐다. 검색 탭에 입력하면 거른다.
 */
const ITEMS = Array.from({ length: 10 }, (_, i) => ({ value: `item${i}`, label: "텍스트", text: `텍스트 ${i + 1}` }));

/** Action Area 컨트롤의 보기: 슬롯에 넣는 내용 몇 가지 */
const ACTION_AREA = {
  none: undefined,
  both: { leadingContent: <TextButton>Text</TextButton>, trailingContent: <SolidButton>Text</SolidButton> },
  leading: { leadingContent: <TextButton>Text</TextButton> },
  trailing: { trailingContent: <SolidButton>Text</SolidButton> },
  other: {
    leadingContent: <CheckboxItem size="small" label="모두 선택" />,
    trailingContent: (
      <div className="flex items-center gap-sm">
        <TextButton variant="assistive">취소</TextButton>
        <SolidButton>적용</SolidButton>
      </div>
    ),
  },
};

const meta = {
  title: "Components/Menu",
  component: Menu,
  argTypes: {
    variant: { name: "Variant", options: ["normal"], control: { type: "radio", labels: { normal: "Normal" } } },
    cellPadding: { name: "Cell Padding", options: ["8px", "12px"], control: { type: "radio" } },
    searchTab: { name: "Search Tab", control: "boolean" },
    actionArea: {
      name: "Action Area",
      options: Object.keys(ACTION_AREA),
      mapping: ACTION_AREA,
      control: {
        type: "select",
        labels: {
          none: "False",
          both: "Text Button · Solid Button",
          leading: "Leading Content만 (Text Button)",
          trailing: "Trailing Content만 (Solid Button)",
          other: "다른 내용 (Checkbox Item · 버튼 두 개)",
        },
      },
    },
    items: { table: { disable: true } },
    value: { name: "Active (value)", control: "text" },
    onSelect: { table: { disable: true } },
    onClose: { table: { disable: true } },
    // 열리자마자 키보드로 움직일 수 있게 포커스한다 (Select·Task Menu·Avatar 메뉴가 켠다)
    autoFocus: { name: "Auto Focus", control: "boolean" },
    ariaLabel: { table: { disable: true } },
    width: { name: "Width", options: ["default", "min"], control: { type: "radio", labels: { default: "Default", min: "Min" } } },
    flush: { name: "Flush", control: "boolean" },
    className: { table: { disable: true } },
  },
  args: { variant: "normal", cellPadding: "8px", searchTab: true, autoFocus: false, items: ITEMS, ariaLabel: "메뉴", width: "default", flush: false },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 363:81573 (기본: Search Tab 켜짐, Action Area 꺼짐). 항목 10개라 넘쳐서 스크롤하면 Scroll Bar가 보인다 */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Menu {...args} onSelect={(value) => updateArgs({ value })} />;
  },
};

const CELLS = [
  { label: "Search Tab=True, Action Area=False", props: {} },
  { label: "Search Tab=True, Active 항목", props: { value: "item1" } },
  {
    label: "Search Tab=True, Action Area=True",
    props: { actionArea: ACTION_AREA.both },
  },
  { label: "Search Tab=True, Action Area=True (Trailing Content만)", props: { actionArea: ACTION_AREA.trailing } },
  { label: "Search Tab=True, Action Area=True (다른 내용)", props: { actionArea: ACTION_AREA.other } },
  /** 설정 Select 옵션: 기본값 옆 Caption "기본" (기본 일정 길이 등) */
  {
    label: "Search Tab=False, Caption 항목 (설정 Select)",
    props: {
      searchTab: false,
      value: "60",
      items: [
        { value: "15", label: "15분" },
        { value: "30", label: "30분" },
        { value: "60", label: "1시간", caption: "기본" },
        { value: "120", label: "2시간" },
      ],
    },
  },
  /** Task Detail 카테고리 Select: 항목 왼쪽에 카테고리 색 (Leading Content = Color Swatch Small) */
  {
    label: "Search Tab=False, Leading Content 항목 (Task Detail 카테고리)",
    props: {
      searchTab: false,
      value: "study",
      items: [
        { value: "work", label: "업무", leadingContent: <ColorSwatch size="small" color="var(--denotives-violet)" /> },
        { value: "study", label: "학업", leadingContent: <ColorSwatch size="small" color="var(--denotives-red)" /> },
        { value: "routine", label: "루틴", leadingContent: <ColorSwatch size="small" color="var(--denotives-yellow)" /> },
      ],
    },
  },
  /** 설정 화면 카테고리 행의 더보기 메뉴 */
  {
    label: "Search Tab=False, Width=Min (카테고리 더보기)",
    props: {
      searchTab: false,
      items: [
        { value: "rename", label: "이름 바꾸기" },
        { value: "delete", label: "삭제" },
      ],
      width: "min" as const,
    },
  },
  /** Task Menu·Avatar 메뉴: Popover가 위치를 잡아 바깥 위아래 여백이 없다 */
  {
    label: "Search Tab=False, Width=Min, Flush=True (Task Menu)",
    props: {
      searchTab: false,
      width: "min" as const,
      flush: true,
      items: [
        { value: "edit", label: "수정" },
        { value: "delete", label: "삭제", negative: true },
      ],
    },
  },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {CELLS.map(({ label, props }) => (
        <VariantCell key={label} label={`Variant=Normal, Cell Padding=8px, ${label}`}>
          <Menu variant="normal" cellPadding="8px" searchTab items={ITEMS} ariaLabel="메뉴" onSelect={() => {}} {...props} />
        </VariantCell>
      ))}
      {/* 항목 한 칸을 크게: 리소스 Content의 Vertical Padding=12px */}
      <VariantCell label="Variant=Normal, Cell Padding=12px, Search Tab=True">
        <Menu variant="normal" cellPadding="12px" searchTab items={ITEMS} ariaLabel="메뉴" onSelect={() => {}} />
      </VariantCell>
    </VariantGrid>
  ),
};
