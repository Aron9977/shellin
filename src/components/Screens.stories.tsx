import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HomePage from "@/app/page";

/**
 * Figma: Home (126:82378) — 앱의 홈 화면(src/app/page.tsx)을 그대로 그린다. 앱과 같은 상태·동작이 들어 있다:
 *   - 인박스: 입력·제목/설명 나눔·별, 검색(조합 중 한글 포함)·중요만 보기, 새 일정 강조
 *   - 컨트롤 탭: 미니 캘린더(파란 날짜 = 투데이, 회색 = 타임블록 기간), 현황 숫자, 상태·카테고리 필터
 *   - Tab 키로 컨트롤 ↔ 인박스, 아이콘 메뉴 아래 Drawer로 패널 접기·펼치기
 *   - 투데이 이전/다음/오늘, 타임블록 이전/다음 주 (타임블록 주만 따로 움직인다)
 * Figma Home 크기(1594×960)로 보여 준다.
 */
const meta = {
  title: "Home",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  name: "Home",
  render: () => (
    <div className="h-[var(--layout-home-height)] w-[var(--layout-home-width)]">
      <HomePage />
    </div>
  ),
};
