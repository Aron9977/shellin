/**
 * 토큰 CSS 파일(src/styles/tokens/*.css)의 내용을 읽어 목록으로 만든다.
 * /tokens 페이지(파일을 직접 읽음)와 Storybook Foundations(?raw로 가져옴)가 같이 쓴다.
 * 견본 목록을 따로 관리하지 않고 항상 토큰 파일에서 만든다.
 */

export type Declaration = { name: string; value: string };

/** "--name: value;" 목록 */
export function declarations(css: string): Declaration[] {
  return [...css.matchAll(/^\s*--([\w-]+):\s*(.+?);\s*$/gm)].map(([, name, value]) => ({ name, value }));
}

export function groupBy<T>(list: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of list) map.set(key(item), [...(map.get(key(item)) ?? []), item]);
  return map;
}

/** semantic 값에서 참조한 토큰 이름만 뽑는다. 예: "coolneutral-90 + opacity-88" */
export function references(value: string): string {
  return [...value.matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1]).join(" + ");
}

/** atomic.css → 그룹(green, coolneutral …)별 색 */
export function parseAtomic(css: string) {
  return groupBy(declarations(css), (d) => d.name.replace(/-\d+$/, ""));
}

/** scale.css → space / opacity / radius */
export function parseScale(css: string) {
  return groupBy(declarations(css), (d) => d.name.split("-")[0]);
}

/** semantic.css → Dark 값 목록(그룹별)과 Light 값 */
export function parseSemantic(css: string) {
  const [darkBlock, lightBlock = ""] = css.split("/* Light */");
  const dark = declarations(darkBlock).filter((d) => d.name !== "color-scheme");
  const light = new Map(declarations(lightBlock).map((d) => [d.name, d.value]));
  return { count: dark.length, groups: groupBy(dark, (d) => d.name.split("-")[0]), light };
}

export type ShadowStyle = { figma: string; name: string; className: string; layers: string[] };

/** shadow.css: "/* Shadow/Xsmall *\/\n  --shadow-xsmall: 그림자, 그림자;" */
export function parseShadow(css: string) {
  const styles: ShadowStyle[] = [...css.matchAll(/\/\* (.+?) \*\/\n\s*--(shadow-[\w-]+): (.+?);/g)].map(
    ([, figma, name, value]) => ({ figma, name, className: name, layers: value.split(/,\s*(?![^(]*\))/) }),
  );
  return { count: styles.length, styles };
}

export type TextStyle = { figma: string; guess: boolean; className: string; spec: string };

/** typography.css: "/* Figma 이름 *\/[ /* 추정 … *\/]\n  --slug: 값;\n  --slug-tracking: 값;" */
export function parseTypography(css: string) {
  const styles: TextStyle[] = [
    ...css.matchAll(/\/\* (.+?) \*\/( \/\* 추정[^*]*\*\/)?\n\s*--([\w-]+): (.+?);\n\s*--\3-tracking: (.+?);/g),
  ].map(([, figma, guess, slug, font, tracking]) => ({
    figma,
    guess: Boolean(guess),
    className: `typo-${slug}`,
    spec: `${font.replace(/ var\(--font-([\w-]+)\)/, " · $1")} · ${tracking}`,
  }));
  return { count: styles.length, groups: groupBy(styles, (t) => t.figma.split("/")[0]) };
}
