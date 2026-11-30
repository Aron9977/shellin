import type { ReactNode } from "react";
import { parseAtomic, parseScale, parseSemantic, parseShadow, parseTypography, references } from "@/lib/tokens";

/**
 * 파운데이션(토큰) 견본. /tokens 페이지와 Storybook Foundations가 같이 쓴다.
 * 각 컴포넌트는 토큰 CSS 파일의 내용(css)을 받아 그 안의 토큰을 모두 그린다.
 * 견본 칸의 색·크기는 보여주려는 토큰 자체라서 style로 넣는다.
 */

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

function GroupTitle({ name, count }: { name: string; count?: number }) {
  return (
    <h3 className="typo-label-1-bold text-label-neutral">
      {name}
      {count !== undefined && <span className="typo-label-1-regular text-label-assistive"> {count}</span>}
    </h3>
  );
}

/** Semantic Color: 이름 · Dark 견본 · Light 견본 (각 칸에 참조하는 아토믹·opacity) */
export function SemanticColors({ css }: { css: string }) {
  const { count, groups, light } = parseSemantic(css);
  return (
    <Section title="Semantic Color" count={`${count}개 × Dark / Light`}>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-sm">
        <span />
        <span className="typo-caption-1-tabular-medium text-label-assistive">Dark</span>
        <span className="typo-caption-1-tabular-medium text-label-assistive">Light</span>
      </div>
      {[...groups].map(([group, items]) => (
        <div key={group} className="flex flex-col gap-xs">
          <GroupTitle name={group} />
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
                      {references(mode === "dark" ? value : (light.get(name) ?? ""))}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}

/** Atomic Color: 그룹별 색 견본 */
export function AtomicColors({ css }: { css: string }) {
  const groups = parseAtomic(css);
  const count = [...groups.values()].reduce((sum, list) => sum + list.length, 0);
  return (
    <Section title="Atomic Color" count={`${count}개 · 컴포넌트에서 직접 쓰지 않는다`}>
      {[...groups].map(([group, swatches]) => (
        <div key={group} className="flex flex-col gap-xs">
          <GroupTitle name={group} count={swatches.length} />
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
  );
}

/** Scale: space 막대, radius 상자, opacity 칩 */
export function ScaleTokens({ css }: { css: string }) {
  const groups = parseScale(css);
  const count = [...groups.values()].reduce((sum, list) => sum + list.length, 0);
  return (
    <Section title="Scale" count={`${count}개`}>
      {[...groups].map(([group, items]) => (
        <div key={group} className="flex flex-col gap-xs">
          <GroupTitle name={group} count={items.length} />
          <div className="flex flex-wrap items-end gap-md">
            {items.map(({ name, value }) => (
              <div key={name} className="flex flex-col items-start gap-2xs">
                {group === "space" && <span className="h-xs bg-primary-normal" style={{ width: `var(--${name})` }} />}
                {group === "radius" && (
                  <span
                    className="size-control-xl border border-line-strong bg-fill-normal"
                    style={{ borderRadius: `var(--${name})` }}
                  />
                )}
                {group === "opacity" && (
                  <span className="size-control-xl rounded-sm bg-label-normal" style={{ opacity: `var(--${name})` }} />
                )}
                <span className="typo-caption-2-regular text-label-neutral">--{name}</span>
                <span className="typo-caption-2-regular text-label-assistive">{value}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}

/** Typography: 스타일마다 예시 문장, Figma 이름, 클래스, 값 */
export function TypographyTokens({ css, sample = "쏟아내고 정리하기 Shellin 0123" }: { css: string; sample?: string }) {
  const { count, groups } = parseTypography(css);
  return (
    <Section title="Typography" count={`${count}개 · Figma 텍스트 스타일`}>
      {[...groups].map(([group, styles]) => (
        <div key={group} className="flex flex-col gap-xs">
          <GroupTitle name={group} count={styles.length} />
          <ul className="flex flex-col gap-2xs">
            {styles.map((style) => (
              <li
                key={style.className}
                className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-baseline gap-sm border-b border-line-alternative py-xs"
              >
                <span className={`${style.className} truncate text-label-normal`}>{sample}</span>
                <span className="flex flex-col">
                  <span className="typo-caption-1-tabular-medium text-label-neutral">
                    {style.figma}
                    {style.guess && <span className="text-status-negative"> · 추정</span>}
                  </span>
                  <span className="typo-caption-2-regular text-label-alternative">.{style.className}</span>
                  <span className="typo-caption-2-regular text-label-assistive">{style.spec}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}

/**
 * Shadow: 스타일마다 견본 카드, Figma 이름, 클래스, 그림자 층(box-shadow 값)
 * 그림자 색이 어두운(#171717) 값이라 Dark 배경에서는 거의 안 보인다. 견본 영역만 Light로 보여 준다.
 */
export function ShadowTokens({ css }: { css: string }) {
  const { count, styles } = parseShadow(css);
  return (
    <Section title="Shadow" count={`${count}개 · Figma 효과 스타일`}>
      <ul data-theme="light" className="grid grid-cols-5 gap-xl rounded-lg bg-background-normal p-2xl">
        {styles.map((style) => (
          <li key={style.name} className="flex flex-col gap-md">
            <span
              className="h-control-xl rounded-lg bg-background-elevated"
              style={{ boxShadow: `var(--${style.name})` }}
            />
            <span className="flex flex-col">
              <span className="typo-caption-1-tabular-medium text-label-neutral">{style.figma}</span>
              <span className="typo-caption-2-regular text-label-alternative">.{style.className}</span>
              {style.layers.map((layer) => (
                <span key={layer} className="typo-caption-2-regular text-label-assistive">
                  {layer}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
