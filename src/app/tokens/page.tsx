import { readFileSync } from "node:fs";
import path from "node:path";
import {
  AtomicColors,
  ScaleTokens,
  SemanticColors,
  ShadowTokens,
  TypographyTokens,
} from "@/components/foundations/Foundations";

/**
 * 토큰 견본 페이지
 * src/styles/tokens/의 파일을 빌드할 때 직접 읽어서 그린다. 견본 목록을 따로 관리하지 않는다.
 * Storybook의 Foundations와 같은 컴포넌트를 쓴다.
 */

export const metadata = { title: "Tokens · Shellin" };

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), "src/styles/tokens", file), "utf8");

export default function TokensPage() {
  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-5xl p-2xl">
      <header className="flex flex-col gap-2xs">
        <h1 className="typo-headline-medium text-label-strong">Tokens</h1>
        <p className="typo-label-2-regular text-label-alternative">
          Figma 변수 컬렉션 3개 (atomic → scale → semantic) · 텍스트 스타일 · 효과 스타일
        </p>
      </header>
      <TypographyTokens css={read("typography.css")} />
      <ShadowTokens css={read("shadow.css")} />
      <SemanticColors css={read("semantic.css")} />
      <ScaleTokens css={read("scale.css")} />
      <AtomicColors css={read("atomic.css")} />
    </main>
  );
}
