import type { Preview } from "@storybook/nextjs-vite";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { ComponentDocs } from "./ComponentDocs";
import { useEffect, type ReactNode } from "react";
// 앱과 같은 토큰·Tailwind CSS (atomic → scale → semantic, typography, component-values)
import "../src/app/globals.css";
import { SettingsProvider } from "../src/lib/settings-store";
import { TaskActionsProvider } from "../src/lib/task-actions";
import { useFitWidth } from "./useFitWidth";
import { TasksProvider } from "../src/lib/task-store";

/**
 * 테마: 앱 기본과 같이 Dark. 툴바의 Theme에서 Light로 바꾼다.
 * semantic.css가 <html data-theme>에 따라 값을 바꾸므로 같은 방식으로 전환한다.
 */
/**
 * 드래그를 쓰는 컴포넌트를 따로 볼 때의 DndContext. 앱(src/app/Home.tsx)과 같게 4px 움직여야 끌기가 시작된다.
 * 이 설정이 없으면 누르는 순간 끌기가 시작돼, 끌 수 있는 행 안의 체크박스·별 클릭이 먹힌다.
 */
function StoryDndContext({ children }: { children: ReactNode }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  return <DndContext sensors={sensors}>{children}</DndContext>;
}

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
      // 화면·화면 단위 컴포넌트는 캔버스보다 넓으면 가로에 맞춰 줄여 한 번에 보이게 한다 (useFitWidth)
      useFitWidth(context.viewMode === "story" && /^(Screens|Compositions)\//.test(context.title));
      useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return (
        <div data-theme={theme} className="bg-background-normal p-xl text-label-normal">
          {/* 드래그를 쓰는 컴포넌트(Timeblock Panel, Time Table, Task List, GNB)를 따로 볼 때도 깨지지 않게. Home은 자기 DndContext를 쓴다 */}
          <SettingsProvider requireLogin={false}>
            <TasksProvider>
              {/* 일정 클릭·우클릭 → Task Detail·Task Menu (앱과 같다) */}
              <TaskActionsProvider>
                <StoryDndContext>
                  <Story />
                </StoryDndContext>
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
    // 사이드바는 다섯 묶음이다: Components(기본 컴포넌트) → Compositions(화면 단위 컴포넌트) → Screens(화면) → Foundations(토큰·문서)
    // → Plan(기획 문서: PRD 등. docs/의 파일을 그대로 읽어 보여 준다, 2026-12-10).
    // 스토리 제목(title)의 첫 단계가 묶음 이름이다. 예: "Components/Icon Button", "Compositions/GNB", "Screens/Home".
    // 묶음 안 순서는 아래 order에 적은 순서, 적지 않은 것은 그 뒤에 이름순.
    // Storybook이 이 함수를 문자열로 옮겨 실행하므로 바깥 변수를 쓰지 않는다
    options: {
      storySort: (a, b) => {
        const groups = ["Components", "Compositions", "Screens", "Foundations", "Plan"];
        const order = {
          Components: ["Icon", "Solid Button", "Icon Button", "Text Button", "Scroll Bar", "Divider", "Switch", "Checkbox Item", "Avatar", "Toggle", "Favorite Toggle", "Status Toggle", "Number", "Number Button", "Calendar_Small", "Segmented Control", "Tab Menu", "List Cell", "List Section", "Empty View", "Guide Popover", "Coach Mark", "Task Item", "Today Row", "Inbox Row", "Time Table", "Month Grid"],
          Compositions: ["GNB", "Today Panel", "Timeblock Panel", "Task Detail", "Task Search", "Onboarding", "Feedback Dialog"],
          Screens: ["Landing", "Login", "Home", "Settings", "Proposals"],
          Foundations: ["Color", "Scale", "Typography", "Shadow", "Icons", "Guides", "Code"],
          Plan: ["PRD (프로젝트 정의서)", "작업 규칙 (CLAUDE.md)", "팝업 디자인 개선 시안", "스토리북 정리 보고", "README"],
        };
        // 타입 표기를 쓰면 문자열로 옮긴 뒤 문법 오류가 난다. e의 타입은 a, b에서 추론한다
        const [ka, kb] = [a, b].map((e) => {
          const [group, name, child] = e.title.split("/");
          const list = order[group] || [];
          const groupRank = groups.indexOf(group);
          const rank = list.indexOf(name);
          return [
            groupRank === -1 ? groups.length : groupRank,
            rank === -1 ? list.length : rank,
            name || "",
            // 한 컴포넌트 안에서만 쓰는 리소스(예: Components/Time Table/Resource/Day Label)는 그 컴포넌트 폴더 안, Docs·Default·All Variants 아래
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
