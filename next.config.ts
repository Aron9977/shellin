import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 서버 화면 왼쪽 아래의 Next.js 표시(N 버튼)를 끈다. 디자인 대조에 방해되고 배포에는 원래 나오지 않는다
  devIndicators: false,
  // 배포 주소의 /storybook → Storybook (scripts/build-hosted-storybook.mjs가 public/storybook에 넣는다).
  // 안의 파일을 상대 주소로 불러오므로 rewrite가 아니라 redirect로 index.html까지 보낸다
  redirects: async () => [{ source: "/storybook", destination: "/storybook/index.html", permanent: false }],
};

export default nextConfig;
