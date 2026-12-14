import { cn } from "@/lib/cn";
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
/** Width: 홈이 놓이는 가로. 값을 줄여 가며 화면 가로에 따른 배치(타임블록 줄어듦·잘림·숨김, GNB Overlay, 투두리스트 Fluid)를 본다 */
type Args = { onboarding: boolean; height: "figma" | "800" | "700" | "560"; width: "figma" | "fit" | "1100" | "900" | "760" | "717" | "600" | "440" };

const meta = {
  title: "Screens/Home",
  parameters: { layout: "fullscreen" },
  argTypes: {
    onboarding: { name: "Onboarding (첫 사용 안내를 처음 단계부터)", control: "boolean" },
    height: {
      name: "Height (화면 세로)",
      options: ["figma", "800", "700", "560"],
      control: { type: "select", labels: { figma: "Figma 960", "800": "800", "700": "700", "560": "560 (최소, 이보다 낮으면 페이지 스크롤)" } },
    },
    width: {
      name: "Width (화면 가로)",
      options: ["figma", "fit", "1100", "900", "760", "717", "600", "440"],
      control: {
        type: "select",
        labels: {
          figma: "Figma 1594",
          fit: "창 너비에 맞춤",
          "1100": "1100 (타임블록 줄어듦)",
          "900": "900 (Time Cell 최소 40, 오른쪽 잘림)",
          "760": "760 (타임블록 숨김, 투두리스트 Fluid)",
          "717": "717 (718 미만: GNB 접힘·Overlay)",
          "600": "600",
          "440": "440 (타임블록 숨김)",
        },
      },
    },
  },
  args: { width: "figma", height: "figma", onboarding: false },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Home: Story = {
  name: "Home",
  render: ({ width, height, onboarding }) => (
    <div
      className={cn(width === "figma" && "w-[var(--layout-home-width)]", height === "figma" && "h-[var(--layout-home-height)]")}
      // 스토리에서 고른 가로·세로. 앱에서는 브라우저 창 크기다
      style={{
        ...(width === "figma" || width === "fit" ? {} : { width: `${width}px` }),
        ...(height === "figma" ? {} : { height: `${height}px` }),
      }}
    >
      {/* Onboarding을 켜고 끌 때마다 처음부터 다시 그린다 */}
      <HomePage key={String(onboarding)} onboarding={onboarding} />
    </div>
  ),
};
