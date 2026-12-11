"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSettings } from "@/lib/settings-store";
import { LANDING_SCENE_COUNT, LandingDemo, type LandingDemoScene } from "./LandingDemo";
import { LandingScenes } from "./LandingScenes";

/**
 * 랜딩 페이지 (2026-12-10 최종본, PRD 5장 "랜딩 페이지". Figma 시안 없음 — Claude Design 와이어프레임 "최종본 · 랜딩 페이지")
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 위쪽 막대(로고 · 시작하기) / 첫 화면(로그인 화면 디자인에 로고 자리에 캐치프레이즈, "SHALL WE"는 뺌) →사용 흐름(번호 단계 버튼 + 네모 하나에 단계 제목·문구·화면 창·장면 점.
 *   화면 창은 실제 홈 화면이 장면마다 동작하는 곳을 확대해 자동으로 시연한다) → 장점 세 가지(LandingScenes) → 마무리(시작하기) → 아래 줄
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 첫 화면은 app/login/page.tsx와 같은 그림·좌표·등장 모션을 쓴다 (component-values.css --login-*, globals.css animate-login-*).
 *   로그인 화면을 고치면 여기도 같이 고친다. 버튼 문구만 "Google로 시작하기"다.
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 */
const STEPS = [
  { tab: "일단 적기", title: ["머릿속이 복잡할 땐,", "일단 쏟아내기"], body: "떠오르는 대로 적고 Enter", scenes: [0, 1, 2] },
  { tab: "하루의 시작", title: ["오늘 뭐 하지?", "골라서 쏙 옮기기"], body: "끌어다 놓기만 하면 오늘 할 일이 돼요", scenes: [3, 4] },
  { tab: "시간 정하기", title: ["언제 하지?", "빈 시간에 툭 놓기"], body: "놓으면 계획 끝. 길면 쭉 늘리고, 미루면 옮기면 돼요", scenes: [5, 6] },
  { tab: "체크", title: ["하는 중이면 진행중,", "끝나면 체크!"], body: "못 끝낸 일은 내일로 따라와요. 놓칠 걱정 없이", scenes: [7, 8] },
] as const;
const stepOf = (scene: number) => Math.max(0, STEPS.findIndex((s) => (s.scenes as readonly number[]).includes(scene)));
/** 장면이 끝난 뒤 다음 장면으로 넘어가기까지 (끝 모습을 잠깐 보여 준다). 단계가 바뀔 때는 조금 더 길게 */
const HOLD = 700;
const HOLD_STEP = 1600;

/** 시작하기 버튼 + 안내 문구. 로그인 화면(app/login/page.tsx)의 버튼·문구와 같은 모양이다 */
function StartAction({ className }: { className?: string }) {
  const { signIn } = useSettings();
  return (
    <div className={`flex w-[var(--login-action-w)] flex-col items-start gap-xl ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => void signIn()}
        className="interaction flex h-control-xl w-full cursor-pointer items-center justify-center gap-6 overflow-clip rounded-lg bg-fill-normal px-xl backdrop-blur-[var(--blur-chrome)]"
      >
        <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />
        <span className="typo-body-2-bold text-label-neutral">Google로 시작하기</span>
      </button>
      <p className="landing-legal w-full text-center text-label-alternative">
        로그인하면 <span className="text-label-neutral">이용약관</span>에 동의하고
        <br />
        <Link href="/privacy" className="text-label-neutral hover:underline">
          개인정보처리방침
        </Link>
        을 확인한 것으로 간주합니다.
      </p>
    </div>
  );
}

/** 위쪽 막대의 작은 시작하기 버튼 (첫 화면 버튼과 같은 모양을 작게) */
function HeaderStart() {
  const { signIn } = useSettings();
  return (
    <button
      type="button"
      onClick={() => void signIn()}
      className="interaction flex h-control-md cursor-pointer items-center gap-6 overflow-clip rounded-md bg-fill-normal px-sm backdrop-blur-[var(--blur-chrome)]"
    >
      <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />
      <span className="typo-label-1-medium text-label-neutral">시작하기</span>
    </button>
  );
}

export function Landing() {
  const tourRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<LandingDemoScene>(-1);
  const [replay, setReplay] = useState(0);
  // 화면 창이 화면에 보이는지, 지금 장면의 시연이 끝났는지
  const [inView, setInView] = useState(false);
  const [done, setDone] = useState(false);

  // 자동 재생: 화면 창이 보이면 첫 장면부터 시작하고, 한 장면이 끝나면 잠깐 뒤 다음 장면으로 넘어간다 (마지막 다음은 처음).
  // 화면 밖에 있는 동안에는 넘기지 않고 기다린다
  useEffect(() => {
    const target = windowRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView) return;
    if (scene < 0) {
      setScene(0);
      return;
    }
    if (!done) return;
    const next = ((scene + 1) % LANDING_SCENE_COUNT) as LandingDemoScene;
    const timer = setTimeout(
      () => {
        setDone(false);
        setScene(next);
      },
      stepOf(next) === stepOf(scene) ? HOLD : HOLD_STEP,
    );
    return () => clearTimeout(timer);
  }, [inView, scene, done]);

  // 단계 버튼·장면 점을 누르면 그 장면을 처음부터 보여 주고, 거기서부터 다시 자동으로 이어 간다
  const goToScene = (index: number) => {
    setDone(false);
    setScene(index as LandingDemoScene);
    setReplay((n) => n + 1);
  };

  const active = stepOf(scene);
  const current = STEPS[active];

  return (
    <main className="landing">
      {/* 위쪽 막대: 왼쪽 로고(누르면 맨 위로), 오른쪽 시작하기. 스크롤해도 따라온다 */}
      <header className="landing-header">
        <button
          type="button"
          className="landing-header-logo"
          aria-label="맨 위로"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <img src="/assets/login/logo.svg" alt="Shellin" />
        </button>
        <HeaderStart />
      </header>

      {/* 첫 화면: 로그인 화면 디자인 (빛·3D 그림·버튼·등장 모션). 로고 자리에 캐치프레이즈를 두고, "SHALL WE"는 뺌 */}
      <section className="landing-first">
        <div className="landing-first-stage">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-left-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-left animate-login-light">
              <img src="/assets/login/light-left.svg" alt="" className="size-full max-w-none" />
            </div>
            <div className="absolute top-[var(--login-light-y)] left-[var(--login-light-right-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-right animate-login-light">
              <img src="/assets/login/light-right.svg" alt="" className="size-full max-w-none -scale-x-100" />
            </div>
          </div>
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
          <img
            src="/assets/login/glow.svg"
            alt=""
            aria-hidden
            className="pointer-events-none absolute top-[var(--login-glow-y)] left-[var(--login-glow-x)] h-[var(--login-glow-h)] w-[var(--login-glow-w)] max-w-none animate-login-objects"
          />
          {/* 로고 대신 캐치프레이즈를 먼저 보여 준다 (로고는 위쪽 막대로). 자리·등장 모션은 로그인 화면의 로고와 같다 */}
          <h1 className="landing-hero-title animate-login-logo">
            한 곳에서 빠르게
            <br />
            정리하는 일정 관리
          </h1>
        </div>
        <StartAction className="landing-first-action animate-login-action" />
        {/* 아래에 내용이 더 있다는 표시 (글 없이 화살표만). 누르면 사용 흐름으로 내려간다 */}
        <button
          type="button"
          className="landing-scroll-hint"
          aria-label="어떻게 쓰는지 보기"
          onClick={() => tourRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          <Icon name="mini-arrow-down" size={20} />
        </button>
      </section>

      {/* 사용 흐름: 번호 단계 버튼 → 네모 하나에 제목·문구·화면 창·장면 점 */}
      <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
        <nav className="landing-steps" aria-label="사용 단계">
          {STEPS.map((s, index) => (
            <button
              key={s.tab}
              type="button"
              className="landing-step"
              aria-current={index === active ? "step" : undefined}
              onClick={() => goToScene(s.scenes[0])}
            >
              <span className="landing-step-no">{index + 1}</span>
              {s.tab}
            </button>
          ))}
        </nav>
        <div className="landing-tour-box">
          <div key={active} className="landing-tour-head">
            <h2 className="landing-title">
              {current.title[0]}
              <br />
              {current.title[1]}
            </h2>
            <p className="landing-tour-body">{current.body}</p>
          </div>
          <div ref={windowRef} className="landing-window-wrap">
            <span className="landing-window-glow" aria-hidden />
            <LandingDemo scene={scene} replay={replay} onDone={() => setDone(true)} />
          </div>
          <div className="landing-scene-dots" aria-label="장면">
            {current.scenes.map((index, order) => (
              <button
                key={index}
                type="button"
                className="landing-scene-dot"
                aria-label={`${order + 1}번째 장면`}
                aria-current={index === scene ? "true" : undefined}
                onClick={() => goToScene(index)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-moments" aria-labelledby="landing-moments-title">
        <div className="landing-intro">
          <h2 id="landing-moments-title" className="landing-title">
            캘린더 따로, 메모장 따로
            <br />
            이제 그만
          </h2>
          <p className="landing-lead">여기선 한 화면에서 다 돼요.</p>
        </div>
        <LandingScenes />
      </section>

      <section className="landing-outro">
        <span className="landing-outro-glow" aria-hidden />
        <h2 className="landing-title">
          머릿속에 있는 일정
          <br />
          지금 바로 꺼내 보세요
        </h2>
        <StartAction className="landing-outro-action" />
      </section>

      <footer className="landing-footer">
        <span>© 2026 Shellin</span>
      </footer>
    </main>
  );
}
