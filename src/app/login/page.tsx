"use client";
/* eslint-disable @next/next/no-img-element -- Figma에서 내보낸 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useSettings } from "@/lib/settings-store";

/**
 * 로그인 (Figma Login 402:101862, 2026-12-04)
 * 1594×960 무대를 화면 가운데에 두고 Figma 좌표 그대로 놓는다 (좌표·크기는 component-values.css --login-*).
 * 레이어: 배경 background/normal → 위쪽 양옆 빛 → 3D 그림(88%) → 그림 뒤 어둡게 가라앉히는 타원 → Shellin 로고 → "SHALL WE"
 *        → 버튼 + 안내 문구 (아래 가운데, 너비 290, 사이 space/xl)
 * 그림·로고·문구 그림(SHALL WE 글꼴이 웹에 없어 SVG)은 Figma에서 내보내 public/assets/login에 둔다.
 * 등장: 배경 → 3D 그림(살짝 회전하며) → 로고 → 버튼 순서. 빠르지만 부드럽게 (globals.css --animate-login-*)
 * 버튼 (Figma Solid Button 인스턴스): 높이 48, 좌우 space/xl, 라운드 radius/lg, 배경 fill/normal + 배경 흐림 32,
 *   Google 아이콘 16(size-icon-sm) + 간격 space/6 + Body 2/Bold label/neutral. 코드의 SolidButton은 Assistive/Small만 있어 여기서 같은 토큰으로 그린다.
 * 안내 문구: Caption 1/Tabular - Regular label/alternative, 링크 글자 label/neutral.
 *   이용약관 페이지는 아직 없어 글자만 둔다. 개인정보처리방침은 /privacy로 연결.
 * 로그인하지 않은 채 다른 화면에 들어오면 여기로 온다(lib/settings-store). 로그인하면 홈으로 간다.
 */
export default function LoginPage() {
  const { signIn } = useSettings();
  return (
    <main className="relative h-dvh min-h-[var(--layout-home-height)] w-full min-w-[var(--layout-home-width)] overflow-hidden bg-background-normal motion-reduce:[&_*]:!animate-none">
      <div className="absolute top-1/2 left-1/2 h-[var(--layout-home-height)] w-[var(--layout-home-width)] -translate-x-1/2 -translate-y-1/2">
        {/* 위쪽 양옆 빛 (배경과 함께 먼저 나타난다) */}
        {/* 빛은 위 바깥 모서리에서 아래로 쏘듯 뻗으며 켜진다 (늘어나는 기준점: 왼쪽 빛은 왼쪽 위, 오른쪽 빛은 오른쪽 위) */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-left-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-left animate-login-light">
            <img src="/assets/login/light-left.svg" alt="" className="size-full max-w-none" />
          </div>
          <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-right-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-right animate-login-light">
            <img src="/assets/login/light-right.svg" alt="" className="size-full max-w-none -scale-x-100" />
          </div>
        </div>

        {/* 3D 그림: 살짝 회전하며 커지면서 나타난다 */}
        {/* 나타난 뒤에는 아주 천천히 계속 돈다 (등장 회전은 바깥, 계속 도는 것은 안쪽 그림) */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-[var(--login-objects-y)] left-[var(--login-objects-x)] size-[var(--login-objects-size)] animate-login-objects opacity-[var(--opacity-88)]"
        >
          <img
            src="/assets/login/objects.png"
            alt=""
            className="size-full max-w-none animate-login-objects-spin [filter:var(--shadow-login-objects)]"
          />
        </div>
        {/* 그림 가운데를 어둡게 가라앉혀 로고가 읽히게 하는 타원 (그림과 같이 나타난다) */}
        <img
          src="/assets/login/glow.svg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute top-[var(--login-glow-y)] left-[var(--login-glow-x)] h-[var(--login-glow-h)] w-[var(--login-glow-w)] max-w-none animate-login-objects"
        />

        {/* Shellin 로고 */}
        <h1 className="absolute top-[var(--login-logo-y)] left-[var(--login-logo-x)] m-0 animate-login-logo">
          <img src="/assets/login/logo.svg" alt="Shellin" className="h-[var(--login-logo-h)] w-[var(--login-logo-w)] max-w-none" />
        </h1>
        {/* 맨 위 "SHALL WE" (로고와 같이) */}
        <img
          src="/assets/login/shall-we.svg"
          alt="Shall we"
          className="absolute top-[var(--login-tagline-y)] left-[var(--login-tagline-x)] h-[var(--login-tagline-h)] w-[var(--login-tagline-w)] max-w-none animate-login-logo"
        />

        {/* 버튼 + 안내 문구 */}
        <div className="absolute top-[var(--login-action-y)] left-[var(--login-action-x)] flex w-[var(--login-action-w)] animate-login-action flex-col items-start gap-xl">
          <button
            type="button"
            onClick={() => void signIn()}
            className="interaction flex h-control-xl w-full cursor-pointer items-center justify-center gap-6 overflow-clip rounded-lg bg-fill-normal px-xl backdrop-blur-[var(--blur-chrome)]"
          >
            <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />
            <span className="typo-body-2-bold text-label-neutral">Google로 계속하기</span>
          </button>
          <p className="w-full text-center typo-caption-1-tabular-regular leading-[var(--leading-login-legal)] text-label-alternative">
            로그인하면 <span className="text-label-neutral">이용약관</span>에 동의하고
            <br />
            <Link href="/privacy" className="text-label-neutral hover:underline">
              개인정보처리방침
            </Link>
            을 확인한 것으로 봅니다.
          </p>
        </div>
      </div>
    </main>
  );
}
