import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SettingsProvider } from "@/lib/settings-store";
import { TaskActionsProvider } from "@/lib/task-actions";
import { TasksProvider } from "@/lib/task-store";

// Caption 텍스트 스타일(Figma: Noto Sans)용. Pretendard는 globals.css에서 불러온다.
const notoSans = Noto_Sans({
  variable: "--font-noto-sans-loaded",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Shellin",
  description: "떠오른 일정을 쏟아내고, 오늘 할 일로 옮기고, 시간에 배치하는 일정 관리",
};

/**
 * Microsoft Clarity (2026-12-16, 분석 도구. Amplitude는 lib/analytics.ts).
 * 키(NEXT_PUBLIC_CLARITY_PROJECT_ID)가 없으면 넣지 않고, 개발 주소(localhost 등)에서는 불러오지 않는다.
 */
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const clarityScript = (id: string) => `(function(){
  var h = location.hostname;
  if (h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "0.0.0.0" || /\\.localhost$/.test(h)) return;
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", ${JSON.stringify(id)});
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={notoSans.variable}>
      {/*
        분석 도구가 화면 글자를 가린다 (할 일 제목·메모가 녹화·수집되지 않게, 2026-12-16).
        data-clarity-mask: Clarity 녹화에서 이 안의 글자·입력값을 모두 가린다 / data-amp-mask: Amplitude 클릭 수집이 글자를 읽지 않는다
      */}
      <body data-clarity-mask="True" data-amp-mask="">
        {/* 설정·계정(Supabase user_metadata)과 일정 데이터: 홈·설정 화면이 함께 쓴다 (페이지를 옮겨도 남는다) */}
        <SettingsProvider>
          <TasksProvider>
            {/* 일정 우클릭 메뉴·상세 팝업·삭제 확인 (홈·설정 공용) */}
            <TaskActionsProvider>{children}</TaskActionsProvider>
          </TasksProvider>
        </SettingsProvider>
        {CLARITY_PROJECT_ID && (
          <Script id="clarity" strategy="afterInteractive">
            {clarityScript(CLARITY_PROJECT_ID)}
          </Script>
        )}
      </body>
    </html>
  );
}
