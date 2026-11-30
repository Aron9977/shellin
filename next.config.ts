import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 서버 화면 왼쪽 아래의 Next.js 표시(N 버튼)를 끈다. 디자인 대조에 방해되고 배포에는 원래 나오지 않는다
  devIndicators: false,
};

export default nextConfig;
