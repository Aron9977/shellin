import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Landing } from "@/app/landing/Landing";
import { LandingDemo } from "@/app/landing/LandingDemo";
import { LandingScenes } from "@/app/landing/LandingScenes";

/**
 * 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중 — Figma 시안 없음)
 * 로그인하지 않고 홈 주소로 오면 보이는 화면이다. 앱에서는 /landing에서 늘 볼 수 있다.
 *   - Landing: 페이지 전체. 첫 화면은 로그인 화면 디자인이고, 내리면 실제 홈 화면이 4단계(일단 적기 → 오늘 할 일 → 시간 정하기 → 체크)를
 *     자동으로 되풀이해 시연한다. 그 아래에 "이럴 때, 이렇게" 카드와 마무리가 있다
 *   - Demo: 화면 창만. Step 컨트롤로 단계를 골라 그 단계의 시연을 처음부터 본다 (-1은 시연 전 처음 모습)
 *   - Scenes: "이럴 때, 이렇게" 카드만 (길이 조절, 진행중 이월, 제목/메모 나눔, 다른 날로 옮기기, 현황 숫자)
 * 움직임을 줄이는 설정(prefers-reduced-motion)이면 시연 없이 단계의 끝 모습만 보인다.
 */
const meta = {
  title: "Landing",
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
  args: { step: 0 },
  argTypes: {
    step: {
      name: "Step",
      control: {
        type: "select",
        labels: { [-1]: "처음 모습", 0: "1 일단 적기", 1: "2 오늘 할 일", 2: "3 시간 정하기", 3: "4 체크" },
      },
      options: [-1, 0, 1, 2, 3],
    },
  },
  render: (args) => (
    <div className="landing">
      <div className="landing-pin">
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
