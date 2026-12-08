import type { Preview } from "@storybook/nextjs-vite";
import { DndContext } from "@dnd-kit/core";
import { ComponentDocs } from "./ComponentDocs";
import { useEffect } from "react";
// 앱과 같은 토큰·Tailwind CSS (atomic → scale → semantic, typography, component-values)
import "../src/app/globals.css";
import { SettingsProvider } from "../src/lib/settings-store";
import { TaskActionsProvider } from "../src/lib/task-actions";
import { TasksProvider } from "../src/lib/task-store";

/**
 * 테마: 앱 기본과 같이 Dark. 툴바의 Theme에서 Light로 바꾼다.
 * semantic.css가 <html data-theme>에 따라 값을 바꾸므로 같은 방식으로 전환한다.
 */
const preview: Preview = {
  // 컴포넌트마다 Docs 페이지를 만든다 (설명, 스토리, 컨트롤 + 그 컴포넌트의 코드)
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Semantic Color 모드",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "dark", title: "Dark" },
          { value: "light", title: "Light" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "dark",
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === "light" ? "light" : "dark";
      useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return (
        <div data-theme={theme} className="bg-background-normal p-xl text-label-normal">
          {/* 드래그를 쓰는 컴포넌트(Time Table, Task List, GNB)를 따로 볼 때도 깨지지 않게. Home은 자기 DndContext를 쓴다 */}
          <SettingsProvider requireLogin={false}>
            <TasksProvider>
              {/* 일정 클릭·우클릭 → Task Detail·Task Menu (앱과 같다) */}
              <TaskActionsProvider>
                <DndContext>
                  <Story />
                </DndContext>
              </TaskActionsProvider>
            </TasksProvider>
          </SettingsProvider>
        </div>
      );
    },
  ],
  parameters: {
    // 앱은 App Router라 next/navigation(useRouter·usePathname)을 쓴다. 로그인 확인(SettingsProvider)이 모든 스토리에서 쓰므로 전역으로 켠다
    nextjs: { appDirectory: true },
    docs: { page: ComponentDocs },
    // 사이드바: Solid Button → Icon Button → Text Button → Scroll Bar → Divider → Switch → Checkbox Item → Avatar → Toggle → Favorite Toggle → Status Toggle → Calendar_Small → Segmented Control를 맨 위에, 그다음 Guides → Code → Foundations(Color·Scale·Typography·Shadow·Icons) → Home → 나머지는 파일 순서.
    // Storybook이 이 함수를 문자열로 옮겨 실행하므로 바깥 변수를 쓰지 않는다
    options: {
      storySort: (a, b) => {
        const top = ["Solid Button", "Icon Button", "Text Button", "Scroll Bar", "Divider", "Switch", "Checkbox Item", "Avatar", "Toggle", "Favorite Toggle", "Status Toggle", "Calendar_Small", "Segmented Control", "List Cell", "List Section", "Task Item", "Today Row", "Inbox Row", "Guides", "Code", "Foundations", "Home"];
        const foundations = ["Color", "Scale", "Typography", "Shadow", "Icons"];
        // 타입 표기를 쓰면 문자열로 옮긴 뒤 문법 오류가 난다. e의 타입은 a, b에서 추론한다
        const [ka, kb] = [a, b].map((e) => {
          const [root, child] = e.title.split("/");
          const rank = top.indexOf(root);
          return [
            rank === -1 ? top.length : rank,
            root === "Foundations" ? foundations.indexOf(child) : 0,
            // 한 컴포넌트 안에서만 쓰는 리소스(예: Calendar_Small/Resource/Number Button)는 그 컴포넌트 폴더 안, Docs·Default·All Variants 아래
            child === "Resource" ? 1 : 0,
            e.importPath.endsWith(".mdx") ? 0 : 1,
            e.importPath,
          ];
        });
        for (let i = 0; i < ka.length; i++) {
          if (ka[i] < kb[i]) return -1;
          if (ka[i] > kb[i]) return 1;
        }
        return 0;
      },
    },
    // 배경은 테마(background/normal)가 정한다
    backgrounds: { disable: true },
    layout: "fullscreen",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
};

export default preview;
