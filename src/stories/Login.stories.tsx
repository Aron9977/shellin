import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LoginPage from "@/app/login/page";

/**
 * Figma: Login (402:101862) — 앱의 로그인 화면(src/app/login/page.tsx)을 그대로 그린다.
 *   - 등장: 배경과 위쪽 양옆 빛 → 3D 그림(살짝 회전하며) → 로고와 "SHALL WE" → 버튼 순서. 그림은 나타난 뒤에도 아주 천천히 돈다
 *   - 버튼: Solid Button (Variant=Tertiary, Size=Large, Leading Icon = Google)
 *   - 안내 문구의 "개인정보처리방침"은 /privacy로 간다. 이용약관 페이지는 아직 없어 글자만 있다
 * "Google로 계속하기"는 앱과 같은 동작이다(Supabase 키가 있으면 구글 로그인으로 넘어간다).
 * 캔버스 크기에 맞춰 보여 준다 (2026-12-10): 그림·로고는 화면에 맞춰 줄고 커지고, 버튼은 자리가 따라가고 큰 화면에서만 같이 커지고, 위쪽 빛은 화면 맨 위에 붙어 가로에 비례한다.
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
    // 캔버스를 꽉 채운다: 캔버스(또는 툴바의 Viewport) 크기를 바꿔 화면 크기에 따라 어떻게 놓이는지 본다
    <div className="h-[calc(100dvh-var(--space-xl)*2)] w-full overflow-hidden [&>main]:!h-full">
      <LoginPage />
    </div>
  ),
};
