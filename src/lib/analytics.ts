import * as amplitude from "@amplitude/analytics-browser";
import { sessionReplayPlugin } from "@amplitude/plugin-session-replay-browser";
import type { User } from "@supabase/supabase-js";

/**
 * 사용자 데이터 분석 (Amplitude + 세션 리플레이. Clarity 스크립트는 app/layout.tsx). 2026-12-16
 *
 * 추적 함수는 이 파일 한 곳에 모은다. 화면·저장소 코드는 아래 track… 함수만 부른다.
 * 키: .env.local / Vercel 환경 변수의 NEXT_PUBLIC_AMPLITUDE_API_KEY (없으면 아무것도 보내지 않는다)
 *
 * 개인정보
 *   - 이벤트 속성은 아래 AnalyticsEvents 타입의 값(종류·숫자·참거짓)만 받는다. 할 일 제목·설명·메모·카테고리 이름 같은 글은 넣지 않는다.
 *   - 자동 수집(클릭 등)은 누른 요소의 글자·aria-label·속성을 함께 보내므로, 보내기 직전에 지운다(scrubPlugin).
 *   - 세션 리플레이는 화면의 모든 글자와 입력값을 *로 가린다(conservative).
 *   - 로그인 사용자는 Supabase user id로만 식별한다. 이메일·이름은 보내지 않는다.
 *
 * 전송하지 않는 곳: localhost 등 개발 주소, 키가 없을 때, Storybook (SettingsProvider requireLogin=false).
 *
 * 개발용 로그: 아래 둘 중 하나면 브라우저 콘솔에 [analytics]로 이벤트를 찍는다 (개발 주소에서는 찍기만 하고 보내지 않는다)
 *   - .env.local에 NEXT_PUBLIC_ANALYTICS_DEBUG=true (개발 서버를 다시 켜야 적용)
 *   - 브라우저 콘솔에서 localStorage.setItem("shellin.analytics.debug", "1") 후 새로고침 (배포 주소에서도 된다)
 */

/** 할 일을 어디서 만들었는지 */
export type TaskSource = "inbox" | "today" | "timetable";
/** 시간표에 놓은 일정을 어디서 끌어 왔는지 */
export type ScheduleFrom = "inbox" | "today" | "timetable" | "month";
/** 설정 화면에서 바꾼 항목 (값은 보내지 않는다) */
export type SettingName =
  | "first_tab"
  | "clock"
  | "week_start"
  | "default_view"
  | "block_minutes"
  | "time_range"
  | "carry_over"
  | "completed_last"
  | "due_soon_days"
  | "copy_drag"
  | "keep_inbox_on_drop"
  | "display_name";
/** 랜딩 사용 흐름 시연에서 방문자가 한 일 */
export type LandingDemoAction = "play" | "pause" | "resume" | "prev_step" | "next_step" | "select_step" | "seek";

type Empty = Record<string, never>;
/** 직접 보내는 이벤트와 속성. 속성에 글(할 일 내용)을 넣을 자리가 없도록 값의 종류를 정해 둔다 */
type AnalyticsEvents = {
  "Signed In": { method: "google"; is_first_login: boolean };
  "Task Created": { source: TaskSource; is_first_task: boolean };
  "Task Scheduled": { from: ScheduleFrom; hour: number; is_first_schedule: boolean };
  "Task Completed": { was_scheduled: boolean };
  "Task Deleted": Empty;
  "Settings Changed": { setting_name: SettingName };
  "Onboarding Completed": Empty;
  "Landing Demo Interacted": { action: LandingDemoAction; step: number };
};

const DEBUG_KEY = "shellin.analytics.debug";
const SIGN_IN_KEY = "shellin.analytics.signin";
const firstKey = (kind: string, userId: string) => `shellin.analytics.first.${kind}.${userId}`;
/** 로그인 버튼을 누르고 이 시간 안에 돌아와야 "로그인 성공"으로 센다 */
const SIGN_IN_WINDOW_MS = 10 * 60 * 1000;

/** 초기화를 했는지 (한 번만) */
let started = false;
/** 실제로 Amplitude에 보내는지 */
let sending = false;
/** 지금 식별한 사용자 id */
let currentUserId: string | null = null;

function storage(kind: "local" | "session"): Storage | null {
  try {
    return typeof window === "undefined" ? null : kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/** 개발 주소: 여기서는 데이터를 보내지 않는다 */
function isDevHost(): boolean {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "0.0.0.0" || host.endsWith(".localhost");
}

function debugEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true" || storage("local")?.getItem(DEBUG_KEY) === "1";
}

function log(...args: unknown[]) {
  if (debugEnabled()) console.info("[analytics]", ...args);
}

/** 자동 수집 이벤트(클릭·폼 등)가 요소에서 읽어 오는 글. 할 일 제목이 들어갈 수 있어 보내기 전에 지운다 */
const TEXT_PROPERTIES = [
  "[Amplitude] Element Text",
  "[Amplitude] Element Aria Label",
  "[Amplitude] Element Parent Label",
  "[Amplitude] Element Attributes",
  "[Amplitude] Element Hierarchy",
];

/** 주소에서 로그인 코드(?code=) 같은 쿼리를 뺀다 (구글 로그인에서 돌아온 첫 화면) */
function stripQuery(value: unknown): unknown {
  return typeof value === "string" && value.includes("?") && /^https?:\/\//.test(value) ? value.split("?")[0] : value;
}

const scrubPlugin: amplitude.Types.EnrichmentPlugin = {
  name: "shellin-privacy-scrub",
  type: "enrichment",
  execute: async (event) => {
    const props = event.event_properties as Record<string, unknown> | undefined;
    if (props) {
      for (const key of TEXT_PROPERTIES) if (key in props) delete props[key];
      for (const key of ["[Amplitude] Page Location", "[Amplitude] Page URL", "referrer"]) {
        if (key in props) props[key] = stripQuery(props[key]);
      }
    }
    return event;
  },
};

/**
 * 한 번만 부른다 (SettingsProvider가 앱을 열 때). 키가 없거나 개발 주소면 보내지 않는다
 */
export function initAnalytics() {
  if (started || typeof window === "undefined") return;
  started = true;
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return log("보내지 않음: NEXT_PUBLIC_AMPLITUDE_API_KEY가 없다");
  if (isDevHost()) return log(`보내지 않음: 개발 주소(${window.location.hostname})`);

  amplitude.add(scrubPlugin);
  amplitude.add(
    sessionReplayPlugin({
      sampleRate: 1,
      privacyConfig: {
        // 화면의 모든 글자와 입력값을 *로 가린다 (할 일 제목·설명·메모가 녹화되지 않게)
        defaultMaskLevel: "conservative",
        // Amplitude 대시보드의 리플레이 가림 수준이 위 값을 덮어쓸 수 있어, 화면 전체를 명시적으로도 가린다
        maskSelector: ["body"],
        maskAttributes: ["aria-label", "title", "placeholder", "alt", "value"],
      },
    }),
  );
  amplitude.init(apiKey, {
    autocapture: {
      sessions: true,
      pageViews: { trackHistoryChanges: "pathOnly" },
      formInteractions: true,
      elementInteractions: true,
      attribution: true,
      fileDownloads: false,
    },
    logLevel: debugEnabled() ? amplitude.Types.LogLevel.Debug : amplitude.Types.LogLevel.Warn,
  });
  sending = true;
  log("Amplitude 시작 (세션 리플레이 켬)");
}

function track<E extends keyof AnalyticsEvents>(name: E, properties: AnalyticsEvents[E]) {
  log(name, properties, sending ? "" : "(보내지 않음)");
  if (sending) amplitude.track(name, properties);
}

/** 이번 기기·계정에서 처음인지. 데이터에 이미 있으면(hadBefore) 처음이 아니다. 한 번 세면 다시 처음으로 치지 않는다 */
function isFirst(kind: string, hadBefore: boolean): boolean {
  if (!currentUserId) return !hadBefore;
  const store = storage("local");
  const key = firstKey(kind, currentUserId);
  const seen = store?.getItem(key) === "1";
  store?.setItem(key, "1");
  return !hadBefore && !seen;
}

/* ───── 유저 식별 ───── */

/** 로그인 버튼을 눌렀다 (구글 로그인 화면으로 가기 직전). 돌아와 로그인이 확인되면 Signed In을 보낸다 */
export function markSignInStarted(method: "google") {
  storage("session")?.setItem(SIGN_IN_KEY, JSON.stringify({ method, at: Date.now() }));
}

/**
 * 로그인 상태가 정해질 때마다 부른다 (SettingsProvider). 로그인하면 user id로 식별하고, 로그아웃하면 reset.
 * 방금 로그인 버튼을 눌러 돌아온 것이면 Signed In을 보낸다
 */
export function setAnalyticsUser(user: User | null) {
  const id = user?.id ?? null;
  if (id === currentUserId) return;
  if (!id) {
    currentUserId = null;
    log("reset (로그아웃)");
    if (sending) amplitude.reset();
    return;
  }
  currentUserId = id;
  log("setUserId", id);
  if (sending) amplitude.setUserId(id);

  const session = storage("session");
  const pending = session?.getItem(SIGN_IN_KEY);
  if (!pending) return;
  session?.removeItem(SIGN_IN_KEY);
  try {
    const { method, at } = JSON.parse(pending) as { method: "google"; at: number };
    if (Date.now() - at > SIGN_IN_WINDOW_MS) return;
    // 새 계정은 만든 시각과 마지막 로그인 시각이 같다 (몇 초 차이)
    const created = Date.parse(user?.created_at ?? "");
    const lastSignIn = Date.parse(user?.last_sign_in_at ?? "");
    const isFirstLogin = Number.isFinite(created) && Number.isFinite(lastSignIn) && Math.abs(lastSignIn - created) < 60 * 1000;
    track("Signed In", { method, is_first_login: isFirstLogin });
  } catch {
    // 저장된 값이 깨졌으면 보내지 않는다
  }
}

/* ───── 핵심 이벤트 ───── */

/** 할 일을 만들었다. hadTasksBefore: 이 사용자에게 이미 만든 일정이 있었는지 */
export function trackTaskCreated(source: TaskSource, hadTasksBefore: boolean) {
  track("Task Created", { source, is_first_task: isFirst("task", hadTasksBefore) });
}

/** 할 일을 시간표 칸에 드래그로 놓았다. start: "HH:MM". hadScheduledBefore: 이미 시간표에 놓인 일정이 있었는지 */
export function trackTaskScheduled(from: ScheduleFrom, start: string, hadScheduledBefore: boolean) {
  const hour = parseInt(start.slice(0, 2), 10);
  track("Task Scheduled", { from, hour: Number.isFinite(hour) ? hour : -1, is_first_schedule: isFirst("schedule", hadScheduledBefore) });
}

/** 할 일을 완료했다. wasScheduled: 시간표에 놓인(시작·종료 시간이 있는) 일정이었는지 */
export function trackTaskCompleted(wasScheduled: boolean) {
  track("Task Completed", { was_scheduled: wasScheduled });
}

/** 할 일을 지웠다 (한 건에 한 번) */
export function trackTaskDeleted() {
  track("Task Deleted", {});
}

export function trackSettingsChanged(settingName: SettingName) {
  track("Settings Changed", { setting_name: settingName });
}

export function trackOnboardingCompleted() {
  track("Onboarding Completed", {});
}

/** 랜딩 사용 흐름 시연을 방문자가 조작했다. step: 1부터 */
export function trackLandingDemo(action: LandingDemoAction, step: number) {
  track("Landing Demo Interacted", { action, step });
}
