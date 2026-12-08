// 스토리 스크린샷을 찍고(전), 다시 찍어(후) 비교한다. 화면이 달라지지 않았는지 확인하는 장치.
//
//   node scripts/story-shots.mjs capture <이름> [걸러낼 글자]   돌고 있는 Storybook(6006)의 모든 스토리를 .story-shots/<이름>/ 에 찍는다
//   node scripts/story-shots.mjs compare <전>[,<전2>…] <후>     두 묶음을 픽셀 단위로 비교한다. 다른 것은 <후>를 다시 찍어 확인하고, 그래도 다르면 .story-shots/diff-<전>-<후>/ 에 차이 그림을 남긴다
//
//   node scripts/story-shots.mjs accept <전>[,…] <후> <키> "이유"  의도한 변화를 받아들여 기준을 바꾸고 .story-shots/accepted.log에 적는다
//
// 파일 이름은 "스토리 파일 경로--export 이름"이다. 사이드바 제목(title)을 바꿔도 같은 파일로 비교된다.
// 스토리 파일을 옮기거나 export 이름을 바꿨으면 scripts/story-shots.renames.json 에 { "옛 키": "새 키" } 로 적는다.
import { chromium } from "playwright";
import sharp from "sharp";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ORIGIN = process.env.STORYBOOK_URL ?? "http://localhost:6006";
const ROOT = path.resolve(".story-shots");
// 가짜 데이터의 오늘(2026-10-22)에 맞춘 고정 시각. 현재 시각 선·날짜가 찍을 때마다 달라지지 않게 한다
const FIXED_TIME = new Date("2026-10-22T14:36:00+09:00");
const VIEWPORT = { width: 1594, height: 960 };
const WORKERS = 4;

const keyOf = (entry) =>
  `${entry.importPath.replace(/^\.\//, "").replace(/[/\\]/g, "_")}--${entry.id.split("--")[1]}`;

async function stories() {
  const res = await fetch(`${ORIGIN}/index.json`);
  const { entries } = await res.json();
  return Object.values(entries).filter((e) => e.type === "story");
}

async function settle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.evaluate(async () => {
    // 글꼴은 글자 범위별로 나뉘어 늦게 받아진다. 받는 중인 글꼴이 없는 상태가 세 번 이어질 때까지 기다린다
    // 화면에 있는 글자에 필요한 글꼴 조각을 먼저 받아 둔다 (display: swap이라 늦게 바뀌는 글자가 없게)
    const text = document.body.innerText;
    const faces = new Set([...document.fonts].map((f) => `${f.weight} 16px ${f.family}`));
    await Promise.allSettled([...faces].map((font) => document.fonts.load(font, text)));
    for (let quiet = 0, tries = 0; quiet < 3 && tries < 40; tries++) {
      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 150));
      quiet = document.fonts.status === "loaded" && [...document.fonts].every((f) => f.status !== "loading") ? quiet + 1 : 0;
    }
    // 들어올 때 도는 애니메이션(패널이 떠오르는 것 등)이 끝날 때까지 기다린다. 끝나지 않는 것은 2초에서 끊는다
    const done = Promise.allSettled(document.getAnimations().map((a) => a.finished));
    await Promise.race([done, new Promise((r) => setTimeout(r, 2000))]);
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  await page.waitForTimeout(400);
}

async function capture(name, filter, onlyKeys) {
  const dir = path.join(ROOT, name);
  if (!filter && !onlyKeys) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const list = (await stories()).filter((e) => (onlyKeys ? onlyKeys.has(keyOf(e)) : !filter || keyOf(e).includes(filter) || e.id.includes(filter)));
  const browser = await chromium.launch();
  const failed = [];
  let next = 0;
  // 한 context를 같이 써서 글꼴·그림을 한 번만 받는다
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, locale: "ko-KR", timezoneId: "Asia/Seoul" });
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const page = await context.newPage();
      await page.clock.setFixedTime(FIXED_TIME);
      while (next < list.length) {
        const entry = list[next++];
        const file = path.join(dir, `${keyOf(entry)}.png`);
        try {
          await page.goto(`${ORIGIN}/iframe.html?id=${entry.id}&viewMode=story`, { waitUntil: "load" });
          await page.waitForSelector("#storybook-root > *, body > [data-theme]", { timeout: 20000 });
          const error = await page.locator(".sb-show-errordisplay").count();
          if (error) throw new Error("스토리 렌더 오류");
          await settle(page);
          await page.mouse.move(0, 0);
          await page.screenshot({ path: file, fullPage: true, animations: "disabled", caret: "hide" });
        } catch (e) {
          failed.push(`${entry.id}: ${e.message.split("\n")[0]}`);
        }
      }
    }),
  );
  await browser.close();
  if (!onlyKeys) writeFileSync(path.join(dir, "_index.json"), JSON.stringify(Object.fromEntries(list.map((e) => [keyOf(e), { id: e.id, title: e.title, name: e.name }])), null, 2));
  console.log(`${list.length - failed.length}/${list.length} 장 → ${path.relative(".", dir)}`);
  if (failed.length) {
    console.log("찍지 못함:\n  " + failed.join("\n  "));
    process.exitCode = 1;
  }
}

async function raw(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** 두 그림의 다른 픽셀 수와 영역. 같으면 null */
async function diff(fa, fb, maskFile) {
  if (readFileSync(fa).equals(readFileSync(fb))) return null;
  const [ia, ib] = [await raw(fa), await raw(fb)];
  if (ia.width !== ib.width || ia.height !== ib.height) return `크기 ${ia.width}×${ia.height} → ${ib.width}×${ib.height}`;
  let count = 0;
  let delta = 0;
  let [x0, y0, x1, y1] = [ia.width, ia.height, -1, -1];
  const mask = Buffer.alloc(ia.data.length);
  for (let i = 0; i < ia.data.length; i += 4) {
    const same = ia.data[i] === ib.data[i] && ia.data[i + 1] === ib.data[i + 1] && ia.data[i + 2] === ib.data[i + 2] && ia.data[i + 3] === ib.data[i + 3];
    if (same) { mask[i] = ib.data[i] >> 2; mask[i + 1] = ib.data[i + 1] >> 2; mask[i + 2] = ib.data[i + 2] >> 2; mask[i + 3] = 255; continue; }
    count++;
    for (let c = 0; c < 4; c++) delta = Math.max(delta, Math.abs(ia.data[i + c] - ib.data[i + c]));
    const p = i / 4;
    const [x, y] = [p % ia.width, Math.floor(p / ia.width)];
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    mask[i] = 255; mask[i + 1] = 0; mask[i + 2] = 80; mask[i + 3] = 255;
  }
  if (count === 0) return null;
  if (maskFile) {
    mkdirSync(path.dirname(maskFile), { recursive: true });
    await sharp(mask, { raw: { width: ia.width, height: ia.height, channels: 4 } }).png().toFile(maskFile);
  }
  // 가장자리 다듬기(안티에일리어싱) 정도의 차이: 몇 픽셀이 색 값 조금만 다르다. 눈에 보이지 않아 "미세"로 따로 센다
  const tiny = count <= TINY_PIXELS && delta <= TINY_DELTA ? "미세: " : "";
  return `${tiny}${count}px 다름 (색 차이 최대 ${delta}/255), 영역 (${x0},${y0})–(${x1},${y1})`;
}

/**
 * <전>은 쉼표로 여러 벌을 줄 수 있다(같은 상태를 여러 번 찍은 것). 그중 하나와 같으면 같은 것으로 본다.
 * 글꼴이 늦게 바뀌는 등 찍을 때마다 흔들리는 스토리가 있어서, 다른 것은 <후>를 다시 찍어(최대 RETRIES번) 그래도 다를 때만 "다름"이다.
 */
const RETRIES = 3;
/** 이 픽셀 수 이하이고 색 차이가 이 값 이하면 "미세"(실패로 치지 않고 따로 적는다) */
const TINY_PIXELS = 40;
const TINY_DELTA = 16;
async function compare(before, after) {
  const bases = before.split(",").map((n) => path.join(ROOT, n));
  const b = path.join(ROOT, after);
  const label = `${before.split(",")[0]}-${after}`;
  const out = path.join(ROOT, `diff-${label}`);
  rmSync(out, { recursive: true, force: true });
  const renamesFile = path.resolve("scripts/story-shots.renames.json");
  const renames = existsSync(renamesFile) ? JSON.parse(readFileSync(renamesFile, "utf8")) : {};
  const pngs = (d) => readdirSync(d).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4));
  const beforeKeys = pngs(bases[0]);
  const afterKeys = new Set(pngs(b));
  const report = { same: 0, retried: [], tiny: [], different: [], removed: [], added: [] };
  const check = async (key, target, maskFile) => {
    let reason = null;
    for (const base of bases) {
      const fa = path.join(base, `${key}.png`);
      if (!existsSync(fa)) continue;
      reason = await diff(fa, path.join(b, `${target}.png`), base === bases[0] ? maskFile : undefined);
      if (!reason) return null;
    }
    return reason;
  };
  let pending = [];
  for (const key of beforeKeys) {
    const target = renames[key] ?? key;
    if (!afterKeys.has(target)) { report.removed.push(key); continue; }
    afterKeys.delete(target);
    if (await check(key, target)) pending.push([key, target]);
    else report.same++;
  }
  for (let attempt = 1; attempt <= RETRIES && pending.length; attempt++) {
    await capture(after, undefined, new Set(pending.map(([, target]) => target)));
    const still = [];
    for (const [key, target] of pending) {
      if (await check(key, target)) still.push([key, target]);
      else { report.same++; report.retried.push(key); }
    }
    pending = still;
  }
  for (const [key, target] of pending) {
    const reason = await check(key, target, path.join(out, `${key}.png`));
    (reason.startsWith("미세") ? report.tiny : report.different).push({ key, reason });
  }
  report.added = [...afterKeys];
  console.log(`같음 ${report.same} (다시 찍어 같아진 것 ${report.retried.length}) · 미세 ${report.tiny.length} · 다름 ${report.different.length} · 없어짐 ${report.removed.length} · 새로 생김 ${report.added.length}`);
  for (const d of report.tiny) console.log(`  미세  ${d.key}  (${d.reason})`);
  for (const d of report.different) console.log(`  다름  ${d.key}  (${d.reason})`);
  for (const k of report.removed) console.log(`  없어짐  ${k}`);
  for (const k of report.added) console.log(`  새로 생김  ${k}`);
  if (report.different.length) console.log(`차이 그림: ${path.relative(".", out)}/`);
  writeFileSync(path.join(ROOT, `diff-${label}.json`), JSON.stringify(report, null, 2));
  if (report.different.length || report.removed.length) process.exitCode = 1;
}

/** 의도한 변화를 받아들인다: <후>의 그림을 기준(<전>들)에 덮어쓰고, 이유를 .story-shots/accepted.log에 남긴다 */
function accept(before, after, key, reason) {
  for (const base of before.split(",")) copyFileSync(path.join(ROOT, after, `${key}.png`), path.join(ROOT, base, `${key}.png`));
  appendFileSync(path.join(ROOT, "accepted.log"), `${key}\t${reason ?? ""}\n`);
  console.log(`기준을 바꿈: ${key}`);
}

const [cmd, x, y, z, w] = process.argv.slice(2);
if (cmd === "capture" && x) await capture(x, y);
else if (cmd === "compare" && x && y) await compare(x, y);
else if (cmd === "accept" && x && y && z) accept(x, y, z, w);
else {
  console.log("사용법:\n  node scripts/story-shots.mjs capture <이름> [걸러낼 글자]\n  node scripts/story-shots.mjs compare <전> <후>");
  process.exitCode = 1;
}
