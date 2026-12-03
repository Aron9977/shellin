import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import { Menu } from "./Menu";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Figma: Menu (363:82266). Variant=Normal, Cell Padding=8px.
 * Variant=Radio·Checkbox는 Figma에서 아직 빈 시안(10% 투명, 라디오·체크박스 없음)이라 만들지 않았다.
 * 항목을 누르거나 ↑↓·Enter로 고르면 Active(파란 글자 + 체크)가 바뀐다. 검색 탭에 입력하면 거른다.
 */
const ITEMS = Array.from({ length: 10 }, (_, i) => ({ value: `item${i}`, label: "텍스트", text: `텍스트 ${i + 1}` }));

const meta = {
  title: "Menu",
  component: Menu,
  argTypes: {
    variant: { name: "Variant", options: ["normal"], control: { type: "radio", labels: { normal: "Normal" } } },
    cellPadding: { name: "Cell Padding", options: ["8px"], control: { type: "radio" } },
    searchTab: { name: "Search Tab", control: "boolean" },
    scrollBar: { name: "Scroll Bar", control: "boolean" },
    actionArea: { table: { disable: true } },
    items: { table: { disable: true } },
    value: { name: "Active (value)", control: "text" },
    onSelect: { table: { disable: true } },
    onClose: { table: { disable: true } },
    autoFocus: { table: { disable: true } },
    ariaLabel: { table: { disable: true } },
  },
  args: { variant: "normal", cellPadding: "8px", searchTab: true, scrollBar: false, items: ITEMS, ariaLabel: "메뉴" },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>();
    return <Menu {...args} onSelect={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 363:81573 (기본: Search Tab 켜짐, Scroll Bar·Action Area 꺼짐) */
export const Normal: Story = { name: "Variant=Normal, Cell Padding=8px" };
export const WithActive: Story = { name: "Variant=Normal + Active 항목", args: { value: "item1" } };
export const ScrollBar: Story = { name: "Variant=Normal + Scroll Bar", args: { scrollBar: true } };
export const ActionArea: Story = {
  name: "Variant=Normal + Action Area",
  args: {
    actionArea: {
      leadingContent: <TextButton>Text</TextButton>,
      trailingContent: <SolidButton>Text</SolidButton>,
    },
  },
};
/** 설정 화면 카테고리 행의 더보기 메뉴 */
export const CategoryMore: Story = {
  name: "설정: 카테고리 더보기",
  args: {
    searchTab: false,
    items: [
      { value: "rename", label: "이름 바꾸기" },
      { value: "delete", label: "삭제" },
    ],
    className: "!w-[var(--size-menu-min-w)]",
  },
};
