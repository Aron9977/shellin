"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings-store";
import { Home } from "./Home";
import { Landing } from "./landing/Landing";

/**
 * 홈 주소(/): 로그인하지 않았으면 랜딩 페이지, 했으면 홈 (2026-12-10).
 * Supabase 키가 없는 로컬 개발은 로그인이 없으니 예전처럼 더미 데이터 홈을 보여 준다 (랜딩은 /landing에서 본다).
 * 로그인 확인이 끝나기 전에는 SettingsProvider가 화면을 그리지 않아, 랜딩이 잠깐 보였다 홈으로 바뀌지 않는다.
 * 홈 화면 자체는 app/Home.tsx (Next.js 페이지 파일은 default 말고 다른 컴포넌트를 내보낼 수 없어 나눴다)
 *
 * 주소에 ?onboarding을 붙이면 들어올 때마다(새로고침 포함) 첫 사용 안내를 시작 카드부터 보여 준다 (2026-12-15, 확인용).
 * useSearchParams는 Suspense가 필요해 주소는 화면에 들어온 뒤 window에서 읽는다
 */
export default function Page() {
  const { configured, user } = useSettings();
  const [onboarding, setOnboarding] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("onboarding")) setOnboarding(true);
  }, []);
  return configured && !user ? <Landing /> : <Home onboarding={onboarding || undefined} />;
}
