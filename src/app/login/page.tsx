"use client";

import { SolidButton } from "@/components/ui/SolidButton";
import { useSettings } from "@/lib/settings-store";

/**
 * 로그인 (임시, 2026-12-03). Figma 시안이 아직 없어 토큰과 공용 컴포넌트로만 간단히 만든다.
 * 로그인하지 않은 채 다른 화면에 들어오면 여기로 온다(lib/settings-store). 로그인하면 홈으로 간다.
 * 로그인은 구글만 (Supabase OAuth).
 */
export default function LoginPage() {
  const { signIn } = useSettings();
  return (
    <main className="flex h-dvh items-center justify-center bg-background-alternative p-xl">
      <div className="flex animate-panel-enter flex-col items-center gap-2xl rounded-2xl border border-line-alternative bg-background-elevated px-4xl py-3xl shadow-xlarge">
        <div className="flex flex-col items-center gap-xs text-center">
          <h1 className="typo-title-1-bold text-label-strong">Shellin</h1>
          <p className="typo-body-2-regular text-label-alternative">
            떠오른 일정을 쏟아내고, 오늘 할 일로 옮기고, 시간에 배치하세요.
          </p>
        </div>
        <SolidButton onClick={() => void signIn()}>
          <span className="typo-label-2-bold">구글 계정으로 로그인</span>
        </SolidButton>
      </div>
    </main>
  );
}
