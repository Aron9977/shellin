import { Controls, Description, Primary, Source, Stories, Subtitle, Title, useOf } from "@storybook/addon-docs/blocks";

/**
 * 컴포넌트마다 생기는 Docs 페이지 틀 (preview.tsx의 docs.page).
 * 기본 내용(설명, 첫 스토리, 컨트롤, 모든 스토리) 아래에 그 컴포넌트의 실제 코드를 붙인다.
 * 스토리 파일 이름에서 컴포넌트 파일을 찾는다: TaskItem.stories.tsx → TaskItem.tsx (Home은 src/app/page.tsx)
 */
const sources = import.meta.glob(
  ["../src/components/**/*.tsx", "!../src/components/**/*.stories.tsx", "../src/app/page.tsx"],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

function sourceOf(storyFile: string): { path: string; code: string } | null {
  const file = storyFile.replace(/^\.\//, "");
  const path = file.endsWith("Screens.stories.tsx") ? "src/app/page.tsx" : file.replace(/\.stories\.tsx$/, ".tsx");
  const code = sources[`../${path}`];
  return code ? { path, code } : null;
}

export function ComponentDocs() {
  const meta = useOf("meta");
  const source = sourceOf(String(meta.preparedMeta.parameters.fileName ?? ""));
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <Primary />
      <Controls />
      <Stories />
      {source && (
        <>
          <h2>코드</h2>
          <p>
            <code>{source.path}</code> · {source.code.split("\n").length}줄. 맨 위 주석에 Figma 이름과 variant → props 대응이 있고,
            클래스는 토큰만 씁니다. 파일을 고치면 여기도 바로 바뀝니다.
          </p>
          <Source code={source.code} language="tsx" dark />
        </>
      )}
    </>
  );
}
