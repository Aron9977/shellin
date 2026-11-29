// src/icons/*.svg → src/icons/index.ts (아이콘 레지스트리, 자동 생성)
// 실행: npm run icons
// - 파일 이름이 아이콘 이름이다 (Figma Icon/Normal/ 뒤 이름을 kebab-case로)
// - 색은 currentColor만 허용한다. 다른 색이 있으면 실패한다.
// - clipPath(16×16 전체를 자르는 것)는 같은 id가 여러 번 그려지면 충돌하므로 벗겨낸다.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "src/icons");
const files = readdirSync(dir).filter((f) => f.endsWith(".svg")).sort();
const entries = [];
for (const file of files) {
  const name = file.replace(/\.svg$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`${file}: 이름은 kebab-case여야 한다`);
  const svg = readFileSync(path.join(dir, file), "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) throw new Error(`${file}: viewBox가 없다`);
  let body = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  body = body.replace(/<defs>[\s\S]*?<\/defs>/g, "").replace(/<g clip-path="[^"]*">([\s\S]*?)<\/g>/g, "$1");
  const colors = [...body.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]).filter((c) => c !== "currentColor" && c !== "none");
  if (colors.length) throw new Error(`${file}: currentColor가 아닌 색이 있다 (${[...new Set(colors)].join(", ")})`);
  entries.push(`  "${name}": { viewBox: "${viewBox}", body: ${JSON.stringify(body.replace(/\s*\n\s*/g, "").trim())} },`);
}
const out = `// 자동 생성 파일 — 손으로 고치지 않는다. src/icons/*.svg를 바꾼 뒤 \`npm run icons\`
export const icons = {
${entries.join("\n")}
} as const;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];
`;
writeFileSync(path.join(dir, "index.ts"), out);
console.log(`${files.length} icons → src/icons/index.ts`);
