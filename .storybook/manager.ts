import { addons } from "storybook/manager-api";

// 사이드바 맨 위 단계는 네 묶음(Components, Compositions, Screens, Foundations)이고 섹션 제목(root)으로 보여 준다 (2026-12-09).
// 묶음 안에서는 컴포넌트가 폴더로 보이고, 리소스(Components/Calendar_Small/Resource/…)는 그 컴포넌트 폴더 안에 온다
addons.setConfig({
  sidebar: { showRoots: true },
});
