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
        <div data-theme={theme} className="min-h-dvh bg-background-normal p-xl text-label-normal">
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
    // 사이드바: 파운데이션(토큰)을 먼저, 그다음 컴포넌트
    options: {
      storySort: {
        order: ["Guides", "Code", "Foundations", ["Color", "Scale", "Typography", "Shadow", "Icons"], "Home", "*"],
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
