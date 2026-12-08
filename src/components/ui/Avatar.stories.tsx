import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Avatar } from "./Avatar";

/**
 * Figma: Avatar (4:188). 쓰는 조합: Size=Medium(Home GNB), Size=XXL + Icon Badge(설정 > 계정)
 * Menu (코드 전용, 2026-12-08): 켜면 아바타를 눌러 아래에 드롭다운(Popover + Menu Normal)을 연다
 */

/** 스토리 안의 예시 항목일 뿐 제품 항목이 아니다 (항목은 쓰는 곳마다 menuItems로 정한다) */
const EXAMPLE_MENU_ITEMS = [
  { value: "settings", label: "설정", text: "설정" },
  { value: "logout", label: "로그아웃", text: "로그아웃" },
];
const meta = {
  title: "Avatar",
  component: Avatar,
  argTypes: {
    size: { name: "Size", options: ["medium", "xxl"], control: { type: "radio", labels: { medium: "Medium", xxl: "XXL" } } },
    iconBadge: { name: "Icon Badge", control: "boolean" },
    menu: { name: "Menu (누르면 드롭다운)", control: "boolean" },
    menuItems: { table: { disable: true } },
    onMenuSelect: { table: { disable: true } },
    src: { name: "Picture (사진 주소, 비우면 Default)", control: "text" },
    alt: { name: "alt" },
    className: { table: { disable: true } },
  },
  args: { size: "medium", iconBadge: false, menu: false, menuItems: EXAMPLE_MENU_ITEMS },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      <VariantCell label="Size=Medium, Icon Badge=False">
        <Avatar size="medium" />
      </VariantCell>
      <VariantCell label="Size=XXL, Icon Badge=False">
        <Avatar size="xxl" />
      </VariantCell>
      <VariantCell label="Size=XXL, Icon Badge=True">
        <Avatar size="xxl" iconBadge />
      </VariantCell>
      {/* 닫힌 모양은 Menu=False와 같다. 눌러서 드롭다운을 열어 본다 */}
      <VariantCell label="Size=Medium, Menu=True">
        <Avatar size="medium" menu menuItems={EXAMPLE_MENU_ITEMS} />
      </VariantCell>
    </VariantGrid>
  ),
};
