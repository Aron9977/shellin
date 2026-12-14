import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Home as HomePage } from "@/app/Home";

/**
 * Figma: Home (126:82378) — 앱의 홈 화면(src/app/Home.tsx)을 그대로 그린다. 앱과 같은 상태·동작이 들어 있다:
 *   - 인박스: 입력·제목/설명 나눔·별, 검색(조합 중 한글 포함)·중요만 보기, 새 일정 강조
 *   - 컨트롤 탭: 미니 캘린더(파란 날짜 = 투데이, 회색 = 타임블록 기간), 현황 숫자, 상태·카테고리 필터
 *   - Tab 키로 컨트롤 ↔ 인박스, 아이콘 메뉴 아래 Drawer로 패널 접기·펼치기
 *   - 투데이 이전/다음/오늘, 타임블록 이전/다음 주 (투데이 날짜를 옮겨도 타임블록 주는 그대로. 미니 캘린더는 둘 다 옮긴다)
 *   - 드래그: 인박스 ↔ 투데이 ↔ 타임블록 모두 (타임블록 → 투데이는 시간 비움), 각 목록 안 순서 바꾸기,
 *     Option/Alt를 누른 채 놓으면 복사(투두리스트·타임블록), 타임블록 길이 조절
 *   - 날짜가 지난 진행중 일정은 오늘로 이월(시간 비움)
 * 규칙 전체는 사이드바 Foundations의 "Guides / 디자인 시스템 점검"에 정리했다.
 * Figma Home 크기(1594×960)로 보여 준다.
 */
const meta = {
  title: "Screens/Home",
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
