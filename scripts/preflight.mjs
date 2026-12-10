#!/usr/bin/env node
// 작업 시작 전 환경 점검. CLAUDE.md "작업 순서 > 시작 전"을 자동으로 본다.
// 쓰는 법: npm run preflight -- <고칠 파일…>
// 지난 실패에서 나온 항목만 본다 (Obsidian wiki/권한-환경-막힘.md).
//   - 잠긴 파일: .claude/settings.json deny·ask
//   - 워크트리인지, 사용자가 보는 서버(3000·6006)가 어느 폴더에서 도는지
//   - 같은 종류의 서버가 여러 개 떠 있는지 (.next가 깨진 적이 있다)
//   - 메인 폴더에 다른 세션의 커밋 안 된 변경이 있는지
// 문제가 있으면 끝 코드 1, 알림만 있으면 0.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const files = process.argv.slice(2);
const problems = [];
const notes = [];
const ok = [];

function run(cmd, args, opts = {}) {
  try {
    return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], ...opts }).replace(/\s+$/, "");
  } catch {
    return "";
  }
}

const top = run("git", ["rev-parse", "--show-toplevel"]).trim();
if (!top) {
  console.error("git 저장소 안에서 실행해 주세요.");
  process.exit(1);
}
const realTop = fs.realpathSync.native(top);
const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();

// 2. 워크트리
const gitDir = path.resolve(top, run("git", ["rev-parse", "--git-dir"]));
const commonDir = path.resolve(top, run("git", ["rev-parse", "--git-common-dir"]));
const isWorktree = !same(gitDir, commonDir);
const mainCheckout = fs.realpathSync.native(path.dirname(commonDir));
const branch = run("git", ["branch", "--show-current"]) || "(브랜치 없음)";
if (isWorktree) {
  const mainBranch = run("git", ["-C", mainCheckout, "branch", "--show-current"]);
  notes.push(
    `워크트리 세션입니다 (${branch}). 메인 폴더 ${mainCheckout} (${mainBranch})의 파일은 이 세션에서 고칠 수 없고, 여기서 고친 것은 메인 폴더 서버에 보이지 않습니다.`,
  );
} else {
  ok.push(`메인 폴더에서 작업합니다 (${branch}).`);
}

// 3. 잠긴 파일
function readRules(file) {
  try {
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    return { deny: json.permissions?.deny ?? [], ask: json.permissions?.ask ?? [] };
  } catch {
    return { deny: [], ask: [] };
  }
}
const settingsFiles = [".claude/settings.json", ".claude/settings.local.json"].map((f) => path.join(realTop, f));
const rules = { deny: [], ask: [] };
for (const f of settingsFiles) {
  if (!fs.existsSync(f)) continue;
  const r = readRules(f);
  for (const kind of ["deny", "ask"]) for (const rule of r[kind]) rules[kind].push({ rule, from: path.relative(realTop, f) });
}
function ruleMatches(rule, file) {
  const m = /^(Edit|Write)\((.+)\)$/.exec(rule);
  if (!m) return false;
  let pattern = m[2].replace(/^\.\//, "");
  if (pattern.startsWith("/")) pattern = pattern.slice(1);
  const re = new RegExp(
    "^" +
      pattern
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*\*/g, "\u0000")
        .replace(/\*/g, "[^/]*")
        .replace(/\u0000/g, ".*") +
      "$",
  );
  return re.test(file);
}
if (files.length === 0) {
  const lockedFiles = new Set(
    [...rules.deny, ...rules.ask].map((r) => /^(?:Edit|Write)\((.+)\)$/.exec(r.rule)?.[1]).filter(Boolean),
  );
  notes.push(
    `고칠 파일을 주지 않아 잠금 대조는 건너뜁니다. 잠긴 파일 ${lockedFiles.size}개 (deny ${rules.deny.length}줄, ask ${rules.ask.length}줄). 예: npm run preflight -- src/components/ui/TextField.tsx`,
  );
} else {
  for (const raw of files) {
    const file = path.relative(realTop, path.resolve(raw));
    const deny = rules.deny.find((r) => ruleMatches(r.rule, file));
    const ask = rules.ask.find((r) => ruleMatches(r.rule, file));
    if (deny) {
      problems.push(
        `${file}: ${deny.from}의 deny "${deny.rule}"에 막힙니다. 사용자가 풀어도 이미 시작한 세션에는 적용되지 않으니, 풀고 나서 새 세션에서 작업해야 합니다. 우회하지 않습니다.`,
      );
    } else if (ask) {
      notes.push(`${file}: ${ask.from}의 ask "${ask.rule}" — 고칠 때마다 사용자 허락이 필요합니다.`);
    }
  }
  if (!problems.some((p) => p.includes("deny")) && !notes.some((n) => n.includes(" ask "))) {
    ok.push(`고칠 파일 ${files.length}개는 잠겨 있지 않습니다.`);
  }
}

// 4. 서버
const ports = { 3000: "앱", 3001: "앱", 3002: "앱", 6006: "Storybook", 6007: "Storybook" };
const servers = [];
for (const [port, kind] of Object.entries(ports)) {
  const pids = run("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"]).split("\n").filter(Boolean);
  for (const pid of [...new Set(pids)]) {
    const cwdLine = run("lsof", ["-a", "-p", pid, "-d", "cwd", "-Fn"]).split("\n").find((l) => l.startsWith("n"));
    servers.push({ port, kind, pid, cwd: cwdLine ? cwdLine.slice(1) : "(알 수 없음)" });
  }
}
if (servers.length === 0) {
  notes.push("3000·6006에 떠 있는 서버가 없습니다. 화면을 확인하려면 먼저 켜야 합니다.");
}
for (const s of servers) {
  const where = same(s.cwd, realTop) ? "이 폴더" : same(s.cwd, mainCheckout) ? "메인 폴더" : s.cwd;
  const line = `${s.kind} ${s.port}번 (pid ${s.pid}): ${where}에서 실행 중`;
  if (same(s.cwd, realTop)) ok.push(line);
  else notes.push(`${line} — 여기서 고친 것은 이 서버에 보이지 않습니다.`);
}
for (const kind of ["앱", "Storybook"]) {
  const byFolder = {};
  for (const s of servers.filter((x) => x.kind === kind)) (byFolder[s.cwd.toLowerCase()] ??= []).push(s.port);
  for (const [folder, list] of Object.entries(byFolder)) {
    if (list.length > 1) {
      problems.push(
        `${kind} 서버가 같은 폴더(${folder})에서 ${list.join("·")}번으로 여러 개 떠 있습니다. 같은 .next·캐시를 써서 응답이 멈춘 적이 있으니 하나만 남기세요.`,
      );
    }
  }
}
if (servers.some((s) => s.kind === "앱")) {
  notes.push("앱 개발 서버가 켜져 있습니다. 같은 폴더에서 npm run build를 돌리면 .next가 깨집니다. build가 필요하면 서버를 끄자고 먼저 말합니다.");
}

// 5. 커밋 안 된 변경
const dirtyHere = run("git", ["status", "--short"]).split("\n").filter(Boolean);
if (dirtyHere.length) notes.push(`이 폴더에 커밋 안 된 변경 ${dirtyHere.length}개가 있습니다. 커밋할 때 남의 변경이 섞이지 않게 파일을 지정합니다.`);
if (isWorktree) {
  const dirtyMain = run("git", ["-C", mainCheckout, "status", "--short"]).split("\n").filter(Boolean);
  if (dirtyMain.length) {
    const overlap = files
      .map((f) => path.relative(realTop, path.resolve(f)))
      .filter((f) => dirtyMain.some((l) => l.slice(3) === f));
    notes.push(
      `메인 폴더에 다른 세션이 고치는 중인 파일 ${dirtyMain.length}개: ${dirtyMain.map((l) => l.slice(3)).slice(0, 6).join(", ")}${dirtyMain.length > 6 ? " …" : ""}`,
    );
    if (overlap.length) problems.push(`고칠 파일 중 ${overlap.join(", ")}은 메인 폴더에서 다른 세션이 고치는 중입니다. 겹치지 않게 먼저 사용자와 정합니다.`);
  }
}

// 6. 여기서 못 보는 것
const manual = [
  "Figma 작업이면 Figma 연결이 살아 있는지 (끊겼으면 시작 전에 /mcp 재로그인 부탁)",
  "미리보기 창이 보이는지 (숨어 있으면 헤드리스 Playwright로 확인)",
];

console.log(`\n시작 전 점검 — ${realTop}\n`);
for (const l of ok) console.log(`  ✓ ${l}`);
for (const l of notes) console.log(`  · ${l}`);
for (const l of problems) console.log(`  ✗ ${l}`);
console.log("\n  직접 확인할 것:");
for (const l of manual) console.log(`    - ${l}`);
console.log(problems.length ? `\n문제 ${problems.length}개. 시작 전에 사용자에게 알립니다.\n` : "\n막는 문제 없음.\n");
process.exit(problems.length ? 1 : 0);
