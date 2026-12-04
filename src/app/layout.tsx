import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={notoSans.variable}>
      <body>
        {/* 설정·계정(Supabase user_metadata)과 일정 데이터: 홈·설정 화면이 함께 쓴다 (페이지를 옮겨도 남는다) */}
        <SettingsProvider>
          <TasksProvider>
            {/* 일정 우클릭 메뉴·상세 팝업·삭제 확인 (홈·설정 공용) */}
            <TaskActionsProvider>{children}</TaskActionsProvider>
          </TasksProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
