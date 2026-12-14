import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Landing } from "@/app/landing/Landing";
import { LandingDemo } from "@/app/landing/LandingDemo";
import { LandingScenes } from "@/app/landing/LandingScenes";

/**
 * 랜딩 페이지 (PRD 5장 "랜딩 페이지", Figma 479:213110)
 * 로그인하지 않고 홈 주소로 오면 보이는 화면이다. 앱에서는 /landing에서 늘 볼 수 있다.
 *   - Landing: 페이지 전체. 첫 화면(3D 그림 · 캐치프레이즈 · 홈 미리보기) → 사용 흐름(화면 창이 1 → 4단계를 자동 재생)
 *     → 장점 세 가지(스크롤하면 하나씩 펼쳐지는 아코디언) → 마무리
 *   - Demo: 화면 창만. Scene으로 장면을 골라 그 장면의 시연을 처음부터 본다 (-1은 시연 전 처음 모습). Tab은 GNB에 펼쳐 둘 탭
 *   - Scenes: 장점 세 가지만 (스크롤해야 펼쳐진다)
 * 움직임을 줄이는 설정(prefers-reduced-motion)이면 시연 없이 장면의 끝 모습만 보인다.
 */
const meta = {
  title: "Screens/Landing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

export const Page: StoryObj = {
  name: "Landing",
  parameters: { controls: { disable: true } },
  render: () => <Landing />,
};

export const Demo: StoryObj<typeof LandingDemo> = {
  name: "Demo",
  args: { scene: 0, tab: "inbox" },
  argTypes: {
    tab: {
      name: "Tab",
      control: { type: "inline-radio", labels: { inbox: "Inbox", control: "Control" } },
      options: ["inbox", "control"],
    },
    scene: {
      name: "Scene",
      control: {
        type: "select",
        labels: {
          [-1]: "처음 모습",
          0: "1 일단 적기 · 전체 화면",
          1: "1 일단 적기 · 입력창",
          2: "1 일단 적기 · 목록 위로",
          3: "2 하루의 시작 · 끌어다 놓기",
          4: "2 하루의 시작 · 전체 화면",
          5: "3 시간 정하기 · 놓고 늘이기",
          6: "3 시간 정하기 · 다른 날로",
          7: "4 체크 · 진행중 → 완료",
          8: "4 체크 · 다음 날 이월",
        },
      },
      options: [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    },
  },
  render: (args) => (
    <div className="landing">
      <div className="landing-tour">
        <div className="landing-window-wrap">
          <LandingDemo {...args} />
        </div>
      </div>
    </div>
  ),
};

export const Scenes: StoryObj = {
  name: "Scenes",
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="landing">
      <LandingScenes />
    </div>
  ),
};
