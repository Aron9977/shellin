import { addons } from "storybook/manager-api";

// 사이드바 맨 위 단계를 대문자 섹션 제목(root)이 아니라 폴더로 보여 준다 (2026-12-08).
// 그래야 Calendar처럼 자기 스토리와 리소스(Calendar/Resource/…)를 함께 가진 컴포넌트가 제자리에서 폴더로 보인다
addons.setConfig({
  sidebar: { showRoots: false },
});
