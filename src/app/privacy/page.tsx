import type { Metadata } from "next";

export const metadata: Metadata = { title: "개인정보처리방침 · Shellin" };

/**
 * 개인정보처리방침 (임시, 2026-12-04). 구글 로그인 앱 게시(Google Auth Platform 브랜딩)에 필요한 공개 페이지.
 * 로그인하지 않아도 볼 수 있다 (lib/settings-store PUBLIC_PATHS). Figma 시안 없이 토큰과 텍스트 스타일만 쓴다.
 * 실제 운영 방식이 바뀌면 이 내용도 같이 고친다.
 */
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. 받는 정보",
    body: [
      "Google 계정으로 로그인할 때 Google로부터 이메일 주소, 이름, 프로필 사진 주소를 받습니다.",
      "Shellin을 쓰면서 직접 입력한 일정(제목, 설명, 날짜, 시간, 마감기한, 상태, 중요 표시), 카테고리, 닉네임, 화면·일정 설정을 저장합니다.",
    ],
  },
  {
    title: "2. 쓰는 목적",
    body: [
      "로그인한 사용자를 구분하고, 사용자가 적은 일정과 설정을 다시 보여 주기 위해서만 씁니다.",
      "광고, 판매, 프로필 분석에는 쓰지 않습니다.",
    ],
  },
  {
    title: "3. 저장 위치와 보호",
    body: [
      "정보는 Supabase(데이터베이스·로그인 서비스)에 저장하고, 화면은 Vercel에서 제공합니다.",
      "데이터베이스 보안 규칙으로 각 사용자는 자기 데이터만 읽고 고칠 수 있습니다.",
    ],
  },
  {
    title: "4. 다른 곳에 넘기는지",
    body: ["위 서비스 운영에 필요한 경우를 빼고 다른 사람이나 회사에 정보를 팔거나 넘기지 않습니다."],
  },
  {
    title: "5. 보관 기간과 삭제",
    body: [
      "계정을 쓰는 동안 보관합니다.",
      "삭제를 원하면 운영자에게 요청할 수 있으며, 요청을 받으면 계정과 저장된 일정·카테고리·설정을 모두 지웁니다.",
      "Google 계정 설정(보안 > 타사 앱 및 서비스)에서 Shellin의 접근 권한을 언제든 해제할 수 있습니다.",
    ],
  },
  {
    title: "6. 문의",
    body: ["개인정보에 관한 문의는 Google 로그인 화면에 표시되는 Shellin 개발자 이메일로 보내 주세요."],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-background-alternative px-xl py-3xl">
      <article className="mx-auto flex max-w-[var(--layout-setting-column-width)] flex-col gap-2xl">
        <header className="flex flex-col gap-xs">
          <h1 className="typo-title-2-bold text-label-strong">개인정보처리방침</h1>
          <p className="typo-body-2-regular text-label-alternative">Shellin · 시행일 2026년 12월 4일</p>
        </header>
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-xs">
            <h2 className="typo-headline-bold text-label-normal">{section.title}</h2>
            {section.body.map((line) => (
              <p key={line} className="typo-body-2-regular text-label-neutral">
                {line}
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
