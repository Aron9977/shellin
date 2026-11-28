import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";

/**
 * 토큰 견본 페이지
 * src/styles/tokens/의 3개 파일을 빌드할 때 직접 읽어서 그린다. 견본 목록을 따로 관리하지 않는다.
 * 견본 칸의 색·크기는 보여주려는 토큰 자체라서 style로 넣는다.
 */

export const metadata = { title: "Tokens · Shellin" };

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), "src/styles/tokens", file), "utf8");

/** "--name: value;" 목록 */
function declarations(css: string) {
  return [...css.matchAll(/^\s*--([\w-]+):\s*(.+?);\s*$/gm)].map(([, name, value]) => ({
    name,
    value,
  }));
}

function groupBy<T>(list: T[], key: (item: T) => string) {
  const map = new Map<string, T[]>();
  for (const item of list) map.set(key(item), [...(map.get(key(item)) ?? []), item]);
  return map;
}

/** semantic 값에서 참조한 토큰 이름만 뽑는다. 예: "coolneutral-90 + opacity-88" */
const refs = (value: string) =>
  [...value.matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1]).join(" + ");

function Section({ title, count, children }: { title: string; count: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-md">
      <header className="flex items-baseline gap-xs">
        <h2 className="typo-headline-medium text-label-strong">{title}</h2>
        <span className="typo-label-2-regular text-label-alternative">{count}</span>
      </header>
      {children}
    </section>
  );
}

export default function TokensPage() {
  const atomic = declarations(read("atomic.css"));
  const scale = declarations(read("scale.css"));
  const semanticCss = read("semantic.css");
  const [darkBlock, lightBlock] = semanticCss.split("/* Light */");
  const dark = declarations(darkBlock).filter((d) => d.name !== "color-scheme");
  const light = new Map(declarations(lightBlock).map((d) => [d.name, d.value]));

  const atomicGroups = groupBy(atomic, (d) => d.name.replace(/-\d+$/, ""));
  const scaleGroups = groupBy(scale, (d) => d.name.split("-")[0]);
  const semanticGroups = groupBy(dark, (d) => d.name.split("-")[0]);

  // typography.css: "/* Figma 이름 */[ /* 추정 … */]\n  --slug: 값;\n  --slug-tracking: 값;"
  const typography = [
    ...read("typography.css").matchAll(
      /\/\* (.+?) \*\/( \/\* 추정[^*]*\*\/)?\n\s*--([\w-]+): (.+?);\n\s*--\3-tracking: (.+?);/g,
    ),
  ].map(([, figma, guess, slug, font, tracking]) => ({
    figma,
    guess: Boolean(guess),
    className: `typo-${slug}`,
    spec: `${font.replace(/ var\(--font-([\w-]+)\)/, " · $1")} · ${tracking}`,
  }));
  const typographyGroups = groupBy(typography, (t) => t.figma.split("/")[0]);

  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-5xl p-2xl">
      <header className="flex flex-col gap-2xs">
        <h1 className="typo-headline-medium text-label-strong">Tokens</h1>
        <p className="typo-label-2-regular text-label-alternative">
          Figma 변수 컬렉션 3개 (atomic → scale → semantic) · 텍스트 스타일
        </p>
      </header>

      {/* ── Typography ── */}
      <Section title="Typography" count={`${typography.length}개 · Figma 텍스트 스타일`}>
        {[...typographyGroups].map(([group, styles]) => (
          <div key={group} className="flex flex-col gap-xs">
            <h3 className="typo-label-1-bold text-label-neutral">
              {group}{" "}
              <span className="typo-label-1-regular text-label-assistive">{styles.length}</span>
            </h3>
            <ul className="flex flex-col gap-2xs">
              {styles.map((style) => (
                <li
                  key={style.className}
                  className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-baseline gap-sm border-b border-line-alternative py-xs"
                >
                  <span className={`${style.className} truncate text-label-normal`}>
                    쏟아내고 정리하기 Shellin 0123
                  </span>
                  <span className="flex flex-col">
                    <span className="typo-caption-1-tabular-medium text-label-neutral">
                      {style.figma}
                      {style.guess && <span className="text-status-negative"> · 추정</span>}
                    </span>
                    <span className="typo-caption-2-regular text-label-alternative">
                      .{style.className}
                    </span>
                    <span className="typo-caption-2-regular text-label-assistive">{style.spec}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      {/* ── Semantic ── */}
      <Section title="Semantic Color" count={`${dark.length}개 × Dark / Light`}>
        {[...semanticGroups].map(([group, items]) => (
          <div key={group} className="flex flex-col gap-xs">
            <h3 className="typo-label-1-bold text-label-neutral">{group}</h3>
            <div className="flex flex-col gap-2xs">
              {items.map(({ name, value }) => (
                <div
                  key={name}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-sm"
                >
                  <span className="truncate typo-caption-1-tabular-regular text-label-normal">--{name}</span>
                  {(["dark", "light"] as const).map((mode) => (
                    <div
                      key={mode}
                      data-theme={mode}
                      className="flex min-w-0 items-center gap-xs rounded-md bg-background-normal p-2xs"
                    >
                      <span
                        className="size-control-md shrink-0 rounded-sm border border-line-alternative"
                        style={{ background: `var(--${name})` }}
                      />
                      <span className="truncate typo-caption-2-regular text-label-alternative">
                        {refs(mode === "dark" ? value : (light.get(name) ?? ""))}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="typo-caption-1-tabular-regular text-label-assistive">가운데 칸은 Dark, 오른쪽 칸은 Light 값이다.</p>
      </Section>

      {/* ── Scale ── */}
      <Section title="Scale" count={`${scale.length}개`}>
        {[...scaleGroups].map(([group, items]) => (
          <div key={group} className="flex flex-col gap-xs">
            <h3 className="typo-label-1-bold text-label-neutral">
              {group} <span className="typo-label-1-regular text-label-assistive">{items.length}</span>
            </h3>
            <div className="flex flex-wrap items-end gap-md">
              {items.map(({ name, value }) => (
                <div key={name} className="flex flex-col items-start gap-2xs">
                  {group === "space" && (
                    <span className="h-xs bg-primary-normal" style={{ width: `var(--${name})` }} />
                  )}
                  {group === "radius" && (
                    <span
                      className="size-control-xl border border-line-strong bg-fill-normal"
                      style={{ borderRadius: `var(--${name})` }}
                    />
                  )}
                  {group === "opacity" && (
                    <span
                      className="size-control-xl rounded-sm bg-label-normal"
                      style={{ opacity: `var(--${name})` }}
                    />
                  )}
                  <span className="typo-caption-2-regular text-label-neutral">--{name}</span>
                  <span className="typo-caption-2-regular text-label-assistive">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      {/* ── Atomic ── */}
      <Section title="Atomic Color" count={`${atomic.length}개`}>
        {[...atomicGroups].map(([group, swatches]) => (
          <div key={group} className="flex flex-col gap-xs">
            <h3 className="typo-label-1-bold text-label-neutral">
              {group} <span className="typo-label-1-regular text-label-assistive">{swatches.length}</span>
            </h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(calc(var(--layout-hour-height)*2),1fr))] gap-xs">
              {swatches.map(({ name, value }) => (
                <li key={name} className="flex min-w-0 flex-col gap-2xs">
                  <span
                    className="h-control-xl w-full rounded-md border border-line-alternative"
                    style={{ background: `var(--${name})` }}
                  />
                  <span className="truncate typo-caption-2-regular text-label-neutral">--{name}</span>
                  <span className="typo-caption-2-regular uppercase text-label-assistive">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>
    </main>
  );
}
