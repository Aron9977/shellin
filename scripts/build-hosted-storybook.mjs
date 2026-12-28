/**
 * Storybook을 빌드해 public/storybook에 넣는다 → 배포 주소의 /storybook에서 열린다 (2026-12-28).
 * Vercel이 `vercel-build`로 부른다. 로컬 `npm run build`는 이 파일을 쓰지 않는다.
 *
 * - 앱과 같은 도메인이라 로그인 쿠키를 함께 쓴다. 스토리에서 실제 일정을 읽거나 고치지 않도록
 *   Supabase·분석 키를 비우고 빌드한다 (키가 없으면 가짜 데이터로 동작한다: src/lib/supabase.ts).
 * - .storybook/main.ts가 public을 통째로 복사하므로, 밖(storybook-static)에 만든 뒤 옮긴다.
 * - Storybook 빌드가 실패해도 앱 배포는 막지 않는다. /storybook만 열리지 않는다.
 */
import { spawnSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";

const OUT = "storybook-static";
const TARGET = "public/storybook";

rmSync(OUT, { recursive: true, force: true });
rmSync(TARGET, { recursive: true, force: true });

const env = { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1" };
for (const name of [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_AMPLITUDE_API_KEY",
  "NEXT_PUBLIC_CLARITY_PROJECT_ID",
]) {
  env[name] = "";
}

const { status } = spawnSync("npx", ["storybook", "build", "-o", OUT], { stdio: "inherit", env });
if (status !== 0) {
  console.error("[storybook] 빌드 실패: /storybook 없이 앱만 배포한다");
  process.exit(0);
}
cpSync(OUT, TARGET, { recursive: true });
console.log(`[storybook] ${TARGET}에 넣었다`);
