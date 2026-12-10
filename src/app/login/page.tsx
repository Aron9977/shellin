"use client";
/* eslint-disable @next/next/no-img-element -- Figma에서 내보낸 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { SolidButton } from "@/components/ui/SolidButton";
import { useSettings } from "@/lib/settings-store";

/**
 * 로그인 (Figma Login 402:101862, 2026-12-04)
 * 1594×960 무대를 화면 가운데에 두고 Figma 좌표 그대로 놓는다 (좌표·크기는 component-values.css --login-*).
 * 반응형 (2026-12-10): 화면이 무대보다 작거나 커도 스크롤 없이 가운데에 맞춘다. 무대(그림·로고)는 화면에 맞춰 통째로 줄고 커지고(최대 1.5배),
 *   버튼은 자리가 따라가고 큰 화면에서만 같이 커진다(작은 창에서는 크기 그대로). 위쪽 빛은 화면 맨 위에 붙어 화면 가로에 비례한다.
 *   빛 그림(light-left·right.svg)은 Figma에서 내보낸 것보다 더 퍼지고 옅게 고쳤다: 흐림 150 → 230, 투명도 88% → 60% (2026-12-10 요청)
 * 레이어: 배경 background/normal → 위쪽 양옆 빛(무대 밖: 화면 맨 위에 고정, 화면 가로에 비례해 커진다) → 3D 그림(88%) → 그림 뒤 어둡게 가라앉히는 타원 → Shellin 로고 → "SHALL WE"
 *        → 버튼 + 안내 문구 (아래 가운데, 너비 290, 사이 space/xl)
 * 그림·로고·문구 그림(SHALL WE 글꼴이 웹에 없어 SVG)은 Figma에서 내보내 public/assets/login에 둔다.
 * 등장: 배경 → 3D 그림(살짝 회전하며) → 로고 → 버튼 순서. 빠르지만 부드럽게 (globals.css --animate-login-*)
 * 버튼: 디자인 시스템 Solid Button (Variant=Tertiary, Size=Large, Figma 인스턴스 402:101902), 너비는 영역 꽉 채움.
 *   Leading Icon은 Icon/Color/Google(여러 색이라 <img>), 글자는 인스턴스에서 Body 2/Bold로 덮어써 그대로 따른다.
 * 안내 문구: Caption 1/Tabular - Regular label/alternative, 링크 글자 label/neutral.
 *   이용약관 페이지는 아직 없어 글자만 둔다. 개인정보처리방침은 /privacy로 연결.
 * 로그인하지 않은 채 다른 화면에 들어오면 여기로 온다(lib/settings-store). 로그인하면 홈으로 간다.
 */
export default function LoginPage() {
  const { signIn } = useSettings();
  return (
    <main
      // 화면 크기에 맞춘다 (2026-12-10): main이 기준 상자(@container/size)이고, 무대 배율 --login-scale = 화면이 무대(1594×960)보다
      // 가로·세로 중 더 모자란 쪽의 비율(최대 1.5). 길이끼리는 calc로 나눌 수 없어 tan(atan2(a, b))로 a/b를 구한다
      className="relative h-dvh w-full overflow-hidden bg-background-normal [container-type:size] [--login-scale:min(tan(atan2(100cqw,var(--layout-home-width))),tan(atan2(100cqh,var(--layout-home-height))),1.5)] motion-reduce:[&_*]:!animate-none"
    >
      {/* 무대: 그림·로고·"SHALL WE". 화면 가운데에 두고 화면에 맞춰 통째로 줄이거나 키운다 (작은 창에서도 가운데, 잘리지 않는다).
          쌓는 순서 (2026-12-10): 무대 뒤(그림 → 어두운 타원) → 위쪽 빛 → 무대 앞(로고, "SHALL WE") → 버튼.
          빛이 타원 아래에 있으면 타원이 빛을 둥글게 가려 어색해서, 빛을 타원 위로 올렸다. 글자와 버튼은 빛 위라 또렷하다 */}
      <div className="absolute top-1/2 left-1/2 h-[var(--layout-home-height)] w-[var(--layout-home-width)] -translate-x-1/2 -translate-y-1/2 [scale:var(--login-scale)]">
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
      </div>
      {/* 위쪽 양옆 빛 (배경과 함께 먼저 나타난다). 무대와 따로 화면 맨 위에 붙이고, 화면 가로에 비례해 키운다 (2026-12-10):
          화면이 세로로 길어도 빛이 내려오지 않고, 넓어져도 화면에 대한 빛의 크기·자리가 같다.
          배율 = 화면(main) 너비 100cqw / 무대 너비(1594). 길이끼리는 calc로 나눌 수 없어 tan(atan2(a, b))로 a/b를 구한다 */}
      {/* 빛은 위 바깥 모서리에서 아래로 쏘듯 뻗으며 켜진다 (늘어나는 기준점: 왼쪽 빛은 왼쪽 위, 오른쪽 빛은 오른쪽 위) */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-[var(--layout-home-height)] w-[var(--layout-home-width)] origin-top -translate-x-1/2 [scale:tan(atan2(100cqw,var(--layout-home-width)))]"
      >
        <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-left-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-left animate-login-light">
          <img src="/assets/login/light-left.svg" alt="" className="size-full max-w-none" />
        </div>
        <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-right-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-right animate-login-light">
          <img src="/assets/login/light-right.svg" alt="" className="size-full max-w-none -scale-x-100" />
        </div>
      </div>
      {/* 무대 앞: 로고와 "SHALL WE" (무대 뒤와 같은 자리·배율) */}
      <div className="absolute top-1/2 left-1/2 h-[var(--layout-home-height)] w-[var(--layout-home-width)] -translate-x-1/2 -translate-y-1/2 [scale:var(--login-scale)] pointer-events-none">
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

      </div>
      {/* 버튼 + 안내 문구: 무대 밖. 작은 창에서는 크기를 그대로 두고(글자가 읽히게) 큰 화면에서만 무대와 같이 커진다. 자리는 무대 배율을 따라간다:
          가로는 화면 가운데, 세로는 화면 가운데에서 (무대에서의 y − 무대 높이 절반) × 배율만큼 아래 */}
      <div className="absolute top-[calc(50%+(var(--login-action-y)-var(--layout-home-height)/2)*var(--login-scale))] left-[calc(50%-var(--login-action-w)/2)] flex w-[var(--login-action-w)] origin-top animate-login-action flex-col items-start gap-xl [scale:max(1,var(--login-scale))]">
        <SolidButton
          variant="tertiary"
          size="large"
          leadingIcon={<img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />}
          className="w-full"
          onClick={() => void signIn()}
        >
          Google로 계속하기
        </SolidButton>
        <p className="w-full text-center typo-caption-1-tabular-regular leading-[var(--leading-login-legal)] text-label-alternative">
          로그인하면 <span className="text-label-neutral">이용약관</span>에 동의하고
          <br />
          <Link href="/privacy" className="text-label-neutral hover:underline">
            개인정보처리방침
          </Link>
          을 확인한 것으로 봅니다.
        </p>
      </div>
    </main>
  );
}
