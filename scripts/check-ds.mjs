// 디자인 시스템 점검: 스토리북이 "정리된 디자인 시스템 문서"인지 코드만 읽어 확인한다. (npm run check:ds)
//
//   node scripts/check-ds.mjs            점검하고, 어긋난 것이 있으면 exit 1
//   node scripts/check-ds.mjs --props    컴포넌트별 props와 쓰는 곳 표를 함께 출력한다
//   node scripts/check-ds.mjs --nesting  컴포넌트마다 품는 컴포넌트(네스티드 지도)를 함께 출력한다
//
// 점검 항목
//   [스토리]  컴포넌트마다 스토리 파일이 있고, Default와 All Variants 두 개뿐이다 (화면·Foundations·시안은 예외)
//   [사이드바] 스토리 제목의 첫 단계가 다섯 묶음(Components → Compositions → Screens → Foundations → Plan) 중 하나다
//   [토큰]    컴포넌트에 색상 값, px 값, 토큰을 쓰지 않은 Tailwind 임의값이 없다
//   [props]   제품 코드에서 쓰지 않는 prop이 없다 (Figma variant 등 남겨 둔 것은 scripts/check-ds.allow.json에 이유와 함께)
//   [이름]    같은 뜻의 prop은 이름이 같다 (disable, ariaLabel, focus …), 값은 소문자 kebab-case
//   [값]      제품 코드에서 쓰는 prop 값이 그 컴포넌트의 스토리(Controls, All Variants)에 있다
//   [네스티드] 품는 관계가 코드에 그대로 있다: 리소스(…/Resource/이름)는 그 컴포넌트가 import해 쓰고,
//             다른 컴포넌트와 같은 이름을 파일 안에서 다시 만들지 않는다
//
// "제품 코드" = src/app(확인 페이지 components·ui·tokens 제외)와 src/components. 스토리·시안·확인 페이지는 제품 코드가 아니다.
import ts from "typescript";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const rel = (f) => path.relative(ROOT, f);
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(path.join(ROOT, "src")).filter((f) => /\.tsx?$/.test(f));

const GROUPS = ["Components", "Compositions", "Screens", "Foundations", "Plan"];
const isStoryFile = (f) => f.endsWith(".stories.tsx");
const isNonProduct = (f) => isStoryFile(f) || f.includes("/src/stories/") || f.includes("/foundations/") || f.includes("/src/docs/") || /src\/app\/(components|ui|tokens)\//.test(f);
const isComponent = (f) => /src\/components\/(ui\/)?[A-Z]\w+\.tsx$/.test(f) && !isStoryFile(f);

const allow = JSON.parse(readFileSync(path.join(ROOT, "scripts/check-ds.allow.json"), "utf8"));
const sources = new Map(files.map((f) => [f, ts.createSourceFile(f, readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)]));
const problems = [];
const fail = (rule, where, message) => problems.push({ rule, where, message });

// ───────── 컴포넌트와 props 읽기 ─────────
/** name → { file, props: Map(name → { type, values }) } — 그 파일에 직접 적은 props만 (HTML 속성 상속은 뺀다) */
const comps = new Map();
for (const [file, sf] of sources) {
  if (!isComponent(file)) continue;
  const aliases = new Map();
  sf.forEachChild((n) => { if (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)) aliases.set(n.name.text, n); });
  const literalValues = (t, seen = new Set()) => {
    if (!t) return null;
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) return [t.literal.text];
    if (ts.isUnionTypeNode(t)) { const parts = t.types.map((x) => literalValues(x, seen)); return parts.every(Boolean) ? parts.flat() : null; }
    if (ts.isTypeReferenceNode(t)) {
      const a = aliases.get(t.typeName.getText(sf));
      if (a && ts.isTypeAliasDeclaration(a) && !seen.has(a)) { seen.add(a); return literalValues(a.type, seen); }
    }
    return null;
  };
  const members = (t, out = new Map()) => {
    if (!t) return out;
    if (ts.isTypeLiteralNode(t) || ts.isInterfaceDeclaration(t)) {
      for (const m of t.members) if (ts.isPropertySignature(m)) out.set(m.name.getText(sf), { type: m.type?.getText(sf).replace(/\s+/g, " ") ?? "", values: literalValues(m.type) });
    } else if (ts.isIntersectionTypeNode(t)) t.types.forEach((x) => members(x, out));
    else if (ts.isParenthesizedTypeNode(t)) members(t.type, out);
    else if (ts.isTypeReferenceNode(t)) { const a = aliases.get(t.typeName.getText(sf)); if (a) members(ts.isTypeAliasDeclaration(a) ? a.type : a, out); }
    return out;
  };
  sf.forEachChild((n) => {
    if (!n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
    if (ts.isFunctionDeclaration(n) && n.name && /^[A-Z]/.test(n.name.text)) comps.set(n.name.text, { file, props: members(n.parameters[0]?.type) });
  });
}

// ───────── JSX에서 쓰는 곳 모으기 ─────────
/** comp → prop → { product: Set(값), other: Set(값) }. 값: 글자·숫자·true/false, 그 밖의 식은 "{…}" */
const usage = new Map();
/** 컴포넌트 파일 → 그 파일이 JSX로 그리는 다른 컴포넌트 이름 (네스티드 지도) */
const nesting = new Map();
const literalsIn = (ex, sf, out) => {
  if (!ex) return out;
  if (ts.isStringLiteral(ex) || ts.isNoSubstitutionTemplateLiteral(ex)) out.add(ex.text);
  else if (ts.isNumericLiteral(ex)) out.add(ex.text);
  else if (ex.kind === ts.SyntaxKind.TrueKeyword) out.add("true");
  else if (ex.kind === ts.SyntaxKind.FalseKeyword) out.add("false");
  else if (ts.isConditionalExpression(ex)) { literalsIn(ex.whenTrue, sf, out); literalsIn(ex.whenFalse, sf, out); }
  else if (ts.isParenthesizedExpression(ex)) literalsIn(ex.expression, sf, out);
  else out.add("{…}");
  return out;
};
for (const [file, sf] of sources) {
  const visit = (n) => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const name = n.tagName.getText(sf);
      const comp = comps.get(name);
      if (comp && comp.file !== file) {
        if (isComponent(file)) (nesting.get(file) ?? nesting.set(file, new Set()).get(file)).add(name);
        const where = isNonProduct(file) ? "other" : "product";
        const props = usage.get(name) ?? usage.set(name, new Map()).get(name);
        const note = (prop, values) => {
          const e = props.get(prop) ?? props.set(prop, { product: new Set(), other: new Set(), files: new Set() }).get(prop);
          for (const v of values) e[where].add(v);
          if (where === "product") e.files.add(`${rel(file)}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`);
        };
        for (const a of n.attributes.properties) {
          if (ts.isJsxSpreadAttribute(a)) { note("…", ["{…}"]); continue; }
          const init = a.initializer;
          note(a.name.getText(sf), !init ? ["true"] : ts.isStringLiteral(init) ? [init.text] : literalsIn(init.expression, sf, new Set()));
        }
        if (ts.isJsxOpeningElement(n)) note("children", ["{…}"]);
      }
    }
    n.forEachChild(visit);
  };
  visit(sf);
}

// ───────── [스토리] ─────────
const storyOf = (file) => file.replace(/\.tsx$/, ".stories.tsx");
const storyInfo = new Map(); // 컴포넌트 파일 → { text, title, exports, disabledControls }
for (const file of files.filter(isComponent)) {
  const story = storyOf(file);
  if (!existsSync(story)) { fail("스토리", rel(file), "스토리 파일이 없다"); continue; }
  const sf = sources.get(story);
  const text = sf.getFullText();
  const exports = [];
  let title = null;
  const disabledControls = new Set();
  sf.forEachChild((n) => {
    if (ts.isVariableStatement(n)) {
      const exported = n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      for (const d of n.declarationList.declarations) {
        if (exported) exports.push({ name: d.name.getText(sf), text: d.getText(sf) });
        // meta = { title, argTypes: { x: { table: { disable: true } } | { control: false } } }
        const visit = (o) => {
          if (ts.isPropertyAssignment(o) && o.name.getText(sf) === "title" && ts.isStringLiteral(o.initializer) && title === null) title = o.initializer.text;
          if (ts.isPropertyAssignment(o) && o.name.getText(sf) === "argTypes" && ts.isObjectLiteralExpression(o.initializer) && !exported)
            for (const p of o.initializer.properties) if (ts.isPropertyAssignment(p) && /disable:\s*true|control:\s*false/.test(p.initializer.getText(sf))) disabledControls.add(p.name.getText(sf));
          o.forEachChild(visit);
        };
        if (!exported) visit(d);
      }
    }
  });
  storyInfo.set(file, { story, text, title, exports, disabledControls });
  const names = exports.map((e) => e.name).sort().join(", ");
  if (names !== "AllVariants, Default") fail("스토리", rel(story), `스토리는 Default와 AllVariants 두 개여야 한다 (지금: ${names || "없음"})`);
  for (const e of exports) {
    const want = e.name === "Default" ? "Default" : e.name === "AllVariants" ? "All Variants" : null;
    if (want && !new RegExp(`name:\\s*"${want}"`).test(e.text)) fail("스토리", rel(story), `${e.name}의 name이 "${want}"가 아니다`);
    if (e.name === "AllVariants" && !e.text.includes("ALL_VARIANTS_PARAMETERS")) fail("스토리", rel(story), "AllVariants에 parameters: ALL_VARIANTS_PARAMETERS가 없다");
  }
}

// ───────── [사이드바] ─────────
for (const [file, sf] of sources) {
  if (!isStoryFile(file)) continue;
  const m = /title:\s*"([^"]+)"/.exec(sf.getFullText());
  if (!m) { fail("사이드바", rel(file), "title이 없다"); continue; }
  if (!GROUPS.includes(m[1].split("/")[0])) fail("사이드바", rel(file), `제목 "${m[1]}"의 첫 단계가 네 묶음(${GROUPS.join(", ")})이 아니다`);
}
for (const mdx of walk(path.join(ROOT, "src")).filter((f) => f.endsWith(".mdx"))) {
  const m = /<Meta title="([^"]+)"/.exec(readFileSync(mdx, "utf8"));
  if (m && !GROUPS.includes(m[1].split("/")[0])) fail("사이드바", rel(mdx), `제목 "${m[1]}"의 첫 단계가 네 묶음이 아니다`);
}
const preview = readFileSync(path.join(ROOT, ".storybook/preview.tsx"), "utf8");
if (!preview.includes(JSON.stringify(GROUPS).replace(/,/g, ", "))) fail("사이드바", ".storybook/preview.tsx", `storySort의 묶음 순서가 ${JSON.stringify(GROUPS)}가 아니다`);

// ───────── [토큰] ─────────
/** 주석을 지운 코드 (줄 번호는 유지) */
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, (m) => m.replace(/[^\n]/g, " "));
for (const file of files.filter(isComponent)) {
  const lines = stripComments(sources.get(file).getFullText()).split("\n");
  lines.forEach((line, i) => {
    const at = `${rel(file)}:${i + 1}`;
    const ok = (allow.tokens ?? {})[rel(file)] ?? [];
    const report = (kind, value) => { if (!ok.includes(value)) fail("토큰", at, `${kind} ${value}`); };
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) report("색상 값", m[0]);
    for (const m of line.matchAll(/\b(?:rgba?|hsla?)\(/g)) report("색상 값", m[0] + "…)");
    for (const m of line.matchAll(/(?<![\w-])-?\d*\.?\d+px\b/g)) if (!/["'](?:\d+px)["']/.test(line.slice(Math.max(0, m.index - 1), m.index + m[0].length + 1))) report("px 값", m[0]);
    // Tailwind 임의값: 클래스-[값]. 값이 토큰(var(--…))·inherit·CSS 키워드가 아니면 직접 쓴 값이다
    for (const m of line.matchAll(/(?<=[\s"'`:])!?-?[a-z][\w-]*-\[([^\]]+)\]/g)) {
      const value = m[1];
      if (/var\(--/.test(value) || /^(inherit|length:var|image:var)/.test(value)) continue;
      if (/\d/.test(value) || /#/.test(value)) report("Tailwind 임의값", m[0]);
    }
  });
}

// ───────── [props] 안 쓰는 prop ─────────
const NEVER_FLAG = new Set(["children", "key", "ref"]);
for (const [name, comp] of comps) {
  const used = usage.get(name) ?? new Map();
  const spreadInProduct = used.get("…")?.product.size > 0;
  for (const [prop] of comp.props) {
    if (NEVER_FLAG.has(prop)) continue;
    const inProduct = (used.get(prop)?.product.size ?? 0) > 0;
    if (inProduct) continue;
    const reason = allow.unusedProps?.[name]?.[prop];
    if (reason) continue;
    if (spreadInProduct && allow.spreadProps?.[name]?.includes(prop)) continue;
    fail("props", rel(comp.file), `${name}.${prop} — 제품 코드에서 쓰지 않는다 (Figma variant면 check-ds.allow.json에 이유를 적는다)`);
  }
}
// 남겨 둔 목록에 이제 없는 prop이 적혀 있으면 지우라고 알린다
for (const [name, props] of Object.entries(allow.unusedProps ?? {}))
  for (const prop of Object.keys(props)) {
    const comp = comps.get(name);
    if (!comp?.props.has(prop)) fail("props", "scripts/check-ds.allow.json", `${name}.${prop} — 그런 prop이 없다 (목록에서 지운다)`);
    else if ((usage.get(name)?.get(prop)?.product.size ?? 0) > 0) fail("props", "scripts/check-ds.allow.json", `${name}.${prop} — 이제 제품 코드에서 쓴다 (목록에서 지운다)`);
  }

// ───────── [이름] 같은 뜻은 같은 이름 ─────────
/** 쓰지 않는 이름 → 대신 쓸 이름 */
const RENAME = {
  disabled: "disable", isDisabled: "disable", isActive: "active", isSelected: "selected", isOpen: "open",
  focused: "focus", "aria-label": "ariaLabel", accessibleLabel: "ariaLabel",
  onToggleFavorite: "onFavoriteChange", onFavoriteToggle: "onFavoriteChange", onSelectedChange: "onSelect",
};
const ALLOWED_VALUE = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*|\d+px|not_started|in_progress|completed)$/;
for (const [name, comp] of comps) {
  for (const [prop, info] of comp.props) {
    if (RENAME[prop]) fail("이름", rel(comp.file), `${name}.${prop} → ${RENAME[prop]} (다른 컴포넌트와 같은 이름으로)`);
    for (const v of info.values ?? []) if (!ALLOWED_VALUE.test(v)) fail("이름", rel(comp.file), `${name}.${prop} 값 "${v}" — 소문자 kebab-case가 아니다`);
    // 보이지 않는 이름(스크린리더)은 ariaLabel, 보이는 글자는 label
    const decl = sources.get(comp.file).getFullText();
    const m = new RegExp(`/\\*\\*([^*]|\\*(?!/))*\\*/\\s*${prop}\\??:`).exec(decl);
    if (prop === "label" && m && /스크린리더/.test(m[0])) fail("이름", rel(comp.file), `${name}.label이 스크린리더용 이름이다 → ariaLabel (label은 보이는 글자)`);
  }
  // ariaLabel prop이 있는데 aria-label을 그대로 넘기는 곳 (품긴 컴포넌트의 prop으로 넘긴다)
  const raw = usage.get(name)?.get("aria-label");
  if (comp.props.has("ariaLabel") && raw?.product.size) fail("이름", rel(comp.file), `${name}에 aria-label을 직접 넘긴다 → ariaLabel prop (${[...raw.files].join(", ")})`);
  // HTML 속성을 그대로 받아 disabled로 끄는 곳
  const u = usage.get(name)?.get("disabled");
  if (u?.product.size) fail("이름", rel(comp.file), `${name}에 disabled를 직접 넘긴다 → disable prop (${[...u.files].join(", ")})`);
}

// ───────── [값] 제품에서 쓰는 값이 스토리에 있다 ─────────
for (const [name, comp] of comps) {
  const info = storyInfo.get(comp.file);
  if (!info) continue;
  // 한 파일에 컴포넌트가 여럿이면(ToastAction 등) 파일 이름과 같은 것만 본다
  if (path.basename(comp.file, ".tsx") !== name) continue;
  const allVariants = info.exports.find((e) => e.name === "AllVariants")?.text ?? "";
  // All Variants가 부르는 같은 파일 안 함수·상수까지 본다 (격자를 함수로 뺀 스토리)
  const helpers = info.text.slice(0, info.text.indexOf("export const Default") >>> 0 || 0);
  const shown = allVariants + helpers;
  for (const [prop, decl] of comp.props) {
    const u = usage.get(name)?.get(prop);
    if (!u?.product.size) continue;
    if (info.disabledControls.has(prop) && (decl.values || /^boolean\b/.test(decl.type))) fail("값", rel(info.story), `${name}.${prop} — 제품에서 쓰는데 Controls에서 꺼져 있다`);
    const skip = allow.notInAllVariants?.[name]?.[prop];
    if (decl.values) {
      const values = u.product.has("{…}") ? decl.values : [...u.product];
      for (const v of values) {
        if (!decl.values.includes(v)) continue;
        if (skip) continue;
        if (!new RegExp(`["'\`]${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`).test(shown)) fail("값", rel(info.story), `${name}.${prop}="${v}" — 제품에서 쓰는데 All Variants에 없다 (${[...u.files][0]})`);
      }
    } else if (/^boolean\b/.test(decl.type)) {
      if (skip) continue;
      if (!new RegExp(`\\b${prop}\\b`).test(shown)) fail("값", rel(info.story), `${name}.${prop} — 제품에서 쓰는데 All Variants에 없다 (${[...u.files][0]})`);
    }
  }
}

// ───────── [네스티드] 품는 관계가 코드에 있다 ─────────
const fileOfTitle = new Map([...storyInfo].map(([file, info]) => [info.title, file]));
const importsOf = (file) => {
  const out = new Set();
  sources.get(file).forEachChild((n) => {
    if (ts.isImportDeclaration(n) && n.moduleSpecifier.text.startsWith(".")) out.add(path.resolve(path.dirname(file), n.moduleSpecifier.text));
  });
  return out;
};
for (const [file, info] of storyInfo) {
  // 리소스: "<묶음>/<컴포넌트>/Resource/<이름>" → <컴포넌트>가 이 파일을 import해 쓴다
  // (부모가 직접 그리지 않는 리소스는 check-ds.allow.json의 resources에 이유와 함께)
  const m = /^((?:Components|Compositions)\/[^/]+)\/Resource\/[^/]+$/.exec(info.title ?? "");
  if (!m) continue;
  const parent = fileOfTitle.get(m[1]);
  if (!parent) { fail("네스티드", rel(info.story), `"${info.title}"의 부모 "${m[1]}" 스토리가 없다`); continue; }
  if (allow.resources?.[info.title]) continue;
  if (!importsOf(parent).has(file.replace(/\.tsx$/, ""))) fail("네스티드", rel(parent), `"${info.title}"는 이 컴포넌트의 리소스인데 import해 쓰지 않는다 (${rel(file)})`);
}
for (const [file, sf] of sources) {
  // 다른 컴포넌트와 같은 이름을 파일 안에서 다시 만든다 (다시 그린 코드)
  if (!isComponent(file)) continue;
  sf.forEachChild((n) => {
    const name = ts.isFunctionDeclaration(n) ? n.name?.text : null;
    const other = name && comps.get(name);
    if (other && other.file !== file) fail("네스티드", rel(file), `${name}을(를) 파일 안에서 다시 만든다 → ${rel(other.file)}를 import해 쓴다`);
  });
}

// ───────── 출력 ─────────
if (process.argv.includes("--nesting")) {
  console.log("\n네스티드 지도 (컴포넌트 → JSX로 품는 컴포넌트)");
  for (const [name, comp] of [...comps].sort((a, b) => a[1].file.localeCompare(b[1].file))) {
    const inner = [...(nesting.get(comp.file) ?? [])].sort();
    if (path.basename(comp.file, ".tsx") === name) console.log(`  ${name} → ${inner.length ? inner.join(", ") : "(없음)"}`);
  }
  console.log("");
}
if (process.argv.includes("--props")) {
  for (const [name, comp] of [...comps].sort((a, b) => a[1].file.localeCompare(b[1].file))) {
    console.log(`\n${name}  (${rel(comp.file)})`);
    const used = usage.get(name) ?? new Map();
    for (const [prop, d] of comp.props) {
      const u = used.get(prop);
      const where = u?.product.size ? `제품: ${[...u.product].join(" | ")}` : u?.other.size ? "스토리·확인 페이지에서만" : "안 씀";
      console.log(`  ${prop}${d.values ? ` = ${d.values.join(" | ")}` : `: ${d.type.slice(0, 50)}`}   → ${where}`);
    }
  }
  console.log("");
}
const RULES = ["스토리", "사이드바", "토큰", "props", "이름", "값", "네스티드"];
for (const rule of RULES) {
  const list = problems.filter((p) => p.rule === rule);
  console.log(`${list.length ? "✗" : "✓"} [${rule}] ${list.length ? `${list.length}건` : "통과"}`);
  for (const p of list) console.log(`    ${p.where}  ${p.message}`);
}
// 예외로 둔 것은 통과해도 숨기지 않는다 (기준을 채운 것이 아니라 이유를 적고 남긴 것)
const count = (o) => Object.values(o ?? {}).reduce((n, v) => n + (Array.isArray(v) ? v.length : Object.keys(v).length), 0);
const asked = Object.values(allow.unusedProps ?? {}).flatMap((v) => Object.values(v)).filter((r) => r.startsWith("질문 목록")).length;
console.log(`\n예외 (scripts/check-ds.allow.json): 남겨 둔 prop ${count(allow.unusedProps)}개(그중 질문 목록 ${asked}개) · 펼쳐 넘기는 prop ${count(allow.spreadProps)}개 · 토큰으로 못 바꾼 임의값 ${count(allow.tokens)}개 · All Variants 예외 ${count(allow.notInAllVariants)}개 · 리소스 예외 ${Object.keys(allow.resources ?? {}).length}개`);
console.log(problems.length ? `\n점검 실패: ${problems.length}건` : `\n점검 통과 (컴포넌트 ${comps.size}개, 스토리 파일 ${[...sources.keys()].filter(isStoryFile).length}개)`);
process.exitCode = problems.length ? 1 : 0;
