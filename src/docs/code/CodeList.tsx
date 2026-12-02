import { Source } from "@storybook/addon-docs/blocks";

/**
 * 코드 보기 페이지(Code/…)에서 파일 목록을 접었다 펼 수 있게 보여 준다.
 * files: { 경로: 파일 내용 } (Vite import.meta.glob ?raw). 스토리 파일은 빼고 넘긴다
 * 문서 페이지는 밝은 배경이라 Light 토큰으로 그린다 (data-theme="light")
 */
export function CodeList({ files, notes = {} }: { files: Record<string, string>; notes?: Record<string, string> }) {
  const entries = Object.entries(files).sort(([a], [b]) => a.localeCompare(b));
  return (
    <div data-theme="light" className="flex flex-col gap-xs text-label-normal">
      {entries.map(([path, code]) => {
        const name = path.split("/").pop() ?? path;
        const lines = code.split("\n").length;
        return (
          <details key={path}>
            <summary className="cursor-pointer typo-label-1-bold">
              {name}
              <span className="typo-label-1-regular text-label-alternative">
                {" "}· {lines}줄 · {path.replace(/^(\.\.\/)+/, "src/")}
              </span>
              {notes[name] && <span className="typo-label-1-regular text-label-neutral"> — {notes[name]}</span>}
            </summary>
            <Source code={code} language="tsx" dark />
          </details>
        );
      })}
    </div>
  );
}
