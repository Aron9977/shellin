import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LoginPage from "@/app/login/page";

/**
 * Figma: Login (402:101862) — 앱의 로그인 화면(src/app/login/page.tsx)을 그대로 그린다.
 *   - 등장: 배경과 위쪽 양옆 빛 → 3D 그림(살짝 회전하며) → 로고와 "SHALL WE" → 버튼 순서. 그림은 나타난 뒤에도 아주 천천히 돈다
 *   - 버튼: Solid Button (Variant=Tertiary, Size=Large, Leading Icon = Google)
 *   - 안내 문구의 "개인정보처리방침"은 /privacy로 간다. 이용약관 페이지는 아직 없어 글자만 있다
 * "Google로 계속하기"는 앱과 같은 동작이다(Supabase 키가 있으면 구글 로그인으로 넘어간다).
 * Figma Login 크기(1594×960)로 보여 준다.
 */
const meta = {
  title: "Screens/Login",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Login: Story = {
  name: "Login",
  render: () => (
    <div className="h-[var(--layout-home-height)] w-[var(--layout-home-width)] overflow-hidden">
      <LoginPage />
    </div>
  ),
};
