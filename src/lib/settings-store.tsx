"use client";

import type { User } from "@supabase/supabase-js";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initAnalytics, markSignInStarted, setAnalyticsUser, trackSettingsChanged, type SettingName } from "./analytics";
import { normalizeDisplayName, validateDisplayName } from "./display-name";
import { getSupabase, supabaseConfigured } from "./supabase";

/**
 * 사용자 설정과 계정 (설정 화면, PRD 5장).
 * 저장 위치: Supabase 로그인 사용자의 user_metadata (2026-12-03 결정. 테이블은 tasks·categories 두 개 그대로)
 *   user_metadata.settings: 아래 Settings
 *   user_metadata.display_name: 닉네임. 없으면 구글 프로필 이름(검사를 통과할 때만), 그것도 없으면 "사용자"
 * 로그인하지 않았거나 Supabase 키가 없으면 기본값으로 동작하고, 바꾼 값은 이 화면(새로고침 전)에만 남는다.
 */
export type Settings = {
  /** 화면 > 처음 표시할 탭 */
  firstTab: "inbox" | "control";
  /** 화면 > 시간 표기 방식 */
  clock: "12" | "24";
  /** 화면 > 한 주의 시작 요일 */
  weekStart: "sun" | "mon";
  /** 화면 > 기본 캘린더 뷰. 7일(주) 뷰만 있어 5일·월은 저장만 한다 (PRD 2장 제외) */
  view: "3day" | "5day" | "week" | "month";
  /** 화면 > 기본 일정 길이(분). 새 타임블록 길이 */
  blockMinutes: number;
  /** 화면 > 타임블록 표시 시간 범위. 예: "06-02" = 06:00~다음 날 02:00 */
  timeRange: string;
  /** 일정 > 진행중 일정 다음 날 이월 */
  carryOver: boolean;
  /** 일정 > 완료 일정 맨 아래로 */
  completedLast: boolean;
  /** 일정 > 마감 임박 기준(일) */
  dueSoonDays: number;
  /** 일정 > Option(Alt) 드래그로 복사 */
  copyDrag: boolean;
  /** 일정 > 인박스 일정을 옮겨도 인박스에 남기기 (끄면 옮긴 일정은 인박스에서 빠진다) */
  keepInboxOnDrop: boolean;
  /**
   * 패널 너비(px, 2026-12-04). 홈에서 패널 오른쪽 끝을 끌어 넓힌 값. 0이면 기본(= 최소) 너비
   *   inboxWidth: GNB가 인박스 탭일 때만 쓴다 (컨트롤 탭은 늘 고정 너비) / todayWidth: 투두리스트
   */
  inboxWidth: number;
  todayWidth: number;
  /** 첫 로그인 환영 일정("쉘린에 오신 것을 환영합니다")을 이미 넣었는지 (2026-12-14). 한 번만 넣는다 */
  welcomed: boolean;
  /** 온보딩(첫 사용 안내)을 끝냈거나 건너뛰었는지 (2026-12-14). GNB 도움말을 누르면 다시 본다 */
  onboardingDone: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  firstTab: "inbox",
  clock: "24",
  weekStart: "mon",
  view: "week",
  blockMinutes: 60,
  timeRange: "06-02",
  carryOver: true,
  completedLast: true,
  dueSoonDays: 3,
  copyDrag: true,
  keepInboxOnDrop: false,
  inboxWidth: 0,
  todayWidth: 0,
  welcomed: false,
  onboardingDone: false,
};

/**
 * 패널 너비 설정을 CSS 변수로 화면 전체(html)에 건다. GNB(w-gnb)·투두리스트(w-today)가 이 변수를 따른다.
 * 0이면 지우고 기본값(component-values.css)으로 돌아간다. 끄는 동안에는 저장하지 않고 이것만 바꾼다
 */
export function applyPanelWidth(name: "--layout-gnb-width" | "--layout-today-width", px: number) {
  if (typeof document === "undefined") return;
  if (px > 0) document.documentElement.style.setProperty(name, `${px}px`);
  else document.documentElement.style.removeProperty(name);
}

const FALLBACK_NAME = "사용자";

/** 설정 화면에서 사용자가 바꾸는 값 → 분석 이벤트(Settings Changed)의 setting_name. 패널 너비·환영 일정·온보딩 표시는 세지 않는다 */
const TRACKED_SETTINGS: Partial<Record<keyof Settings, SettingName>> = {
  firstTab: "first_tab",
  clock: "clock",
  weekStart: "week_start",
  view: "default_view",
  blockMinutes: "block_minutes",
  timeRange: "time_range",
  carryOver: "carry_over",
  completedLast: "completed_last",
  dueSoonDays: "due_soon_days",
  copyDrag: "copy_drag",
  keepInboxOnDrop: "keep_inbox_on_drop",
};

/** 로그인 페이지 (임시). 로그인하지 않으면 모든 화면이 여기로 온다 */
export const LOGIN_PATH = "/login";
/** 홈 주소. 로그인하지 않고 오면 로그인 페이지로 보내지 않고 랜딩 페이지를 보여 준다 (app/page.tsx, 2026-12-10) */
const HOME_PATH = "/";
/** 랜딩 페이지를 늘 보여 주는 주소 (디자인 확인용) */
const LANDING_PATH = "/landing";
/** 로그인하지 않아도 볼 수 있는 페이지 (구글 앱 게시에 필요한 개인정보처리방침, 랜딩 페이지) */
const PUBLIC_PATHS = ["/privacy", LANDING_PATH];

/**
 * 지금 설정값. 화면 밖 규칙(lib/tasks 정렬·현황, lib/drag 길이·복사, lib/schedule 시각 표기, 시간표 범위)이 읽는다.
 * SettingsProvider가 그릴 때마다 맞춰 두고, 설정을 쓰는 화면(홈·설정)은 useSettings로 다시 그려진다.
 */
let active: Settings = DEFAULT_SETTINGS;
export function currentSettings(): Settings {
  return active;
}

type SettingsStore = {
  settings: Settings;
  /** 값 하나 이상을 바꾸고 저장한다 (로그인했을 때만 서버에) */
  updateSettings: (patch: Partial<Settings>) => void;
  /** Supabase 키가 있는지 */
  configured: boolean;
  /** 로그인 확인이 끝났는지 */
  ready: boolean;
  user: User | null;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  /** 닉네임 저장. 실패하면 throw */
  saveDisplayName: (name: string) => Promise<void>;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SettingsContext = createContext<SettingsStore | null>(null);

function readSettings(user: User | null): Settings {
  const saved = (user?.user_metadata?.settings ?? {}) as Partial<Settings>;
  return { ...DEFAULT_SETTINGS, ...saved };
}

function readDisplayName(user: User | null): string {
  const meta = user?.user_metadata ?? {};
  if (typeof meta.display_name === "string" && meta.display_name) return meta.display_name;
  // 최초 기본값: 구글 프로필 이름 (닉네임 검사를 통과할 때만)
  const google = normalizeDisplayName(String(meta.full_name ?? meta.name ?? ""));
  return google && validateDisplayName(google) === null ? google : FALLBACK_NAME;
}

export function SettingsProvider({
  children,
  requireLogin = true,
}: {
  children: ReactNode;
  /** 로그인하지 않으면 로그인 페이지로 보낼지. Storybook은 false (화면만 본다) */
  requireLogin?: boolean;
}) {
  const [configured, setConfigured] = useState(supabaseConfigured);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [localName, setLocalName] = useState<string | null>(null);
  active = settings;

  // 분석 도구 시작 (Storybook처럼 로그인 없이 화면만 보는 곳은 켜지 않는다)
  useEffect(() => {
    if (requireLogin) initAnalytics();
  }, [requireLogin]);
  // 로그인하면 user id로 식별, 로그아웃하면 reset. 로그인 버튼을 누르고 돌아온 것이면 Signed In
  useEffect(() => {
    if (requireLogin && ready) setAnalyticsUser(user);
  }, [requireLogin, ready, user]);

  useEffect(() => {
    const supabase = getSupabase();
    setConfigured(supabase !== null);
    if (!supabase) {
      setReady(true);
      return;
    }
    const apply = (next: User | null) => {
      setUser(next);
      setSettings(readSettings(next));
      setReady(true);
    };
    void supabase.auth.getUser().then(({ data }) => apply(data.user));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "INITIAL_SESSION") apply(session?.user ?? null);
      if (event === "USER_UPDATED") setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      const supabase = getSupabase();
      // 저장에 성공하면 바뀐 설정 항목을 분석 도구에 알린다 (값은 보내지 않는다)
      const changed = (Object.keys(patch) as (keyof Settings)[]).flatMap((key) => {
        const name = TRACKED_SETTINGS[key];
        return name && patch[key] !== settings[key] ? [name] : [];
      });
      if (supabase && user)
        void supabase.auth.updateUser({ data: { settings: next } }).then(({ error }) => {
          if (!error) changed.forEach(trackSettingsChanged);
        });
    },
    [settings, user],
  );

  const saveDisplayName = useCallback(
    async (name: string) => {
      const supabase = getSupabase();
      if (!supabase || !user) {
        setLocalName(name);
        return;
      }
      const { data, error } = await supabase.auth.updateUser({
        data: { display_name: name },
      });
      if (error) throw error;
      setUser(data.user);
      trackSettingsChanged("display_name");
    },
    [user],
  );

  const signIn = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 돌아와서 로그인이 확인되면 분석 도구에 Signed In을 보낸다 (lib/analytics)
    markSignInStarted("google");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      // 로그인 페이지·랜딩 페이지에서 누르면 홈으로, 다른 화면(설정 등)에서 누르면 그 화면으로 돌아온다
      options: {
        redirectTo: [LOGIN_PATH, LANDING_PATH].includes(window.location.pathname) ? window.location.origin : window.location.href,
      },
    });
  }, []);

  // 로그아웃하면 로그인 페이지가 아니라 홈 주소(랜딩 페이지)로 간다 (2026-12-14)
  const [signedOut, setSignedOut] = useState(false);
  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    setSignedOut(true);
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<SettingsStore>(
    () => ({
      settings,
      updateSettings,
      configured,
      ready,
      user,
      displayName: user ? readDisplayName(user) : (localName ?? FALLBACK_NAME),
      email: user?.email ?? null,
      avatarUrl: (user?.user_metadata?.avatar_url as string | undefined) ?? null,
      saveDisplayName,
      signIn,
      signOut,
    }),
    [settings, updateSettings, configured, ready, user, localName, saveDisplayName, signIn, signOut],
  );

  // 로그인이 필요하다 (2026-12-03): Supabase 키가 있는데 로그인하지 않았으면 로그인 페이지로, 로그인 페이지에서 로그인하면 홈으로.
  // 홈 주소만 예외다 (2026-12-10): 로그인하지 않고 오면 그 자리에서 랜딩 페이지를 보여 준다 (app/page.tsx).
  // 확인이 끝나기 전과 옮겨 가는 동안은 화면을 그리지 않아 남의 화면(더미 데이터)이 잠깐 보이지 않게 한다.
  // 키가 없으면(로컬에서 키 없이 개발) 예전처럼 로그인 없이 더미 데이터로 동작한다
  const pathname = usePathname();
  const router = useRouter();
  const onLogin = pathname === LOGIN_PATH;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const onHome = pathname === HOME_PATH;
  const redirectTo =
    !requireLogin || isPublic || !configured || !ready
      ? null
      : !user && !onLogin && !onHome
        ? signedOut
          ? HOME_PATH
          : LOGIN_PATH
        : user && onLogin
          ? HOME_PATH
          : null;
  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);
  // 홈 주소에 닿으면 로그아웃 표시를 지운다 (그 뒤 다른 화면으로 가면 다시 로그인 페이지로)
  useEffect(() => {
    if (onHome && signedOut) setSignedOut(false);
  }, [onHome, signedOut]);
  const hidden = (requireLogin && !isPublic && configured && !ready) || redirectTo !== null;

  // 패널 너비 설정 → CSS 변수 (홈·설정 화면 공통)
  useEffect(() => {
    applyPanelWidth("--layout-gnb-width", settings.inboxWidth);
    applyPanelWidth("--layout-today-width", settings.todayWidth);
  }, [settings.inboxWidth, settings.todayWidth]);

  return <SettingsContext.Provider value={value}>{hidden ? null : children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsStore {
  const store = useContext(SettingsContext);
  if (!store) throw new Error("useSettings는 SettingsProvider 안에서만 쓴다");
  return store;
}

/**
 * 안쪽 화면에서만 몇 값을 바꿔 보여 준다 (저장하지 않는다). 랜딩의 홈 미리보기가 로그인하지 않아도 프로필 사진을 보여 줄 때 쓴다
 */
export function SettingsOverride({ value, children }: { value: Partial<SettingsStore>; children: ReactNode }) {
  const store = useSettings();
  const merged = useMemo(() => ({ ...store, ...value }), [store, value]);
  return <SettingsContext.Provider value={merged}>{children}</SettingsContext.Provider>;
}
