"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSettings } from "@/lib/settings-store";
import { LandingDemo, type LandingDemoScene } from "./LandingDemo";
import { LandingScenes } from "./LandingScenes";

/**
 * 랜딩 페이지 (PRD 5장 "랜딩 페이지". Figma 시안 없음 — Claude Design 와이어프레임 "최종본 · 랜딩 페이지", 2026-12-11 수정본)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 위쪽 막대(로고 · 시작하기. 늘 고정, 스크롤하면 경계선·그림자)
 *   / 첫 화면(로그인 화면 그림에 로고 자리는 캐치프레이즈, 아래 "스크롤 ↓")
 *   → 사용 흐름(버전 C: 왼쪽 단계 목록·제목·문구와 오른쪽 화면 창이 화면에 붙어 있고, 스크롤이 다음 단계 위치에 닿으면
 *     글이 바뀌고 그 단계 장면을 처음부터 재생한다. 4단계에서 화면 창 아래 "스크롤 ↓")
 *   → 장점 세 가지(LandingScenes, 제목 → 카드 한 장씩 나타남) → 마무리(가운데로 모이는 빛·동심원 + 시작하기) → 아래 줄
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 첫 화면은 app/login/page.tsx와 같은 그림·좌표를 쓴다 (component-values.css --login-*). 등장 모션은 이 화면 것(styles/landing.css)
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 */
const STEPS = [
  { tab: "일단 적기", title: ["머릿속이 복잡할 땐,", "일단 쏟아내기"], body: "떠오르는 대로 적고 Enter", scenes: [0, 1, 2] },
  { tab: "하루의 시작", title: ["오늘 뭐 하지?", "골라서 쏙 옮기기"], body: "끌어다 놓기만 하면 오늘 할 일이 돼요", scenes: [3, 4] },
  { tab: "시간 정하기", title: ["언제 하지?", "빈 시간에 툭 놓기"], body: "놓으면 계획 끝. 길면 쭉 늘리고, 미루면 옮기면 돼요", scenes: [5, 6] },
  { tab: "체크", title: ["하는 중이면 진행중,", "끝나면 체크!"], body: "못 끝낸 일은 내일로 따라와요. 놓칠 걱정 없이", scenes: [7, 8] },
] as const;
const LAST_STEP = STEPS.length - 1;
/** 한 단계 안에서 장면이 끝난 뒤 다음 장면으로 넘어가기까지 (끝 모습을 잠깐 보여 준다) */
const HOLD = 700;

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
  const stickyRef = useRef<HTMLDivElement>(null);
  const momentsRef = useRef<HTMLElement>(null);
  // 스크롤 위치로 정한 단계, 지금 장면, 같은 장면 다시 하기
  const [step, setStep] = useState(0);
  const [scene, setScene] = useState<LandingDemoScene>(-1);
  const [replay, setReplay] = useState(0);
  const [done, setDone] = useState(false);
  const [inView, setInView] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [momentsShown, setMomentsShown] = useState(false);

  // 스크롤: 위쪽 막대 상태, 사용 흐름 진행(0~1 → 단계 4등분, 내릴수록 배경이 조금 어두워짐)
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 4);
      const section = tourRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;
      const rect = section.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const span = section.offsetHeight - sticky.offsetHeight;
      const progress = span > 0 ? Math.min(1, Math.max(0, (top - rect.top) / span)) : 0;
      section.style.setProperty("--landing-tour-progress", progress.toFixed(3));
      setInView(rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4);
      setStep(Math.min(LAST_STEP, Math.floor(progress * STEPS.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // 장점 세 가지: 구간이 보이면 제목 → 카드가 한 장씩 나타난다 (한 번만)
  useEffect(() => {
    const target = momentsRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setMomentsShown(true);
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // 사용 흐름에 들어오거나 단계가 바뀌면 그 단계의 첫 장면부터 다시 보여 준다
  useEffect(() => {
    if (!inView) return;
    setDone(false);
    setScene(STEPS[step].scenes[0]);
    setReplay((n) => n + 1);
  }, [inView, step]);

  // 한 단계 안에서는 장면이 끝나면 잠깐 뒤 다음 장면으로. 단계의 마지막 장면에서는 멈춰 있는다 (다음 단계는 스크롤로)
  useEffect(() => {
    if (!done || scene < 0) return;
    const scenes = STEPS[step].scenes as readonly number[];
    const next = scenes[scenes.indexOf(scene) + 1];
    if (next === undefined) return;
    const timer = setTimeout(() => {
      setDone(false);
      setScene(next as LandingDemoScene);
    }, HOLD);
    return () => clearTimeout(timer);
  }, [done, scene, step]);

  // 단계 목록을 누르면 그 단계 위치로 스크롤한다 (단계는 스크롤이 바꾼다)
  const goToStep = (index: number) => {
    const section = tourRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    const span = section.offsetHeight - sticky.offsetHeight;
    const y = window.scrollY + section.getBoundingClientRect().top - top + span * ((index + 0.5) / STEPS.length);
    window.scrollTo({ top: y, behavior: "smooth" });
  };
  // 장면 점은 지금 단계 안의 장면을 처음부터
  const goToScene = (index: number) => {
    setDone(false);
    setScene(index as LandingDemoScene);
    setReplay((n) => n + 1);
  };
  const scrollToMoments = () => momentsRef.current?.scrollIntoView({ behavior: "smooth" });

  const current = STEPS[step];

  return (
    <main className="landing">
      {/* 위쪽 막대: 왼쪽 로고(누르면 맨 위로), 오른쪽 시작하기. 늘 고정이고, 스크롤하면 아래 경계선·그림자가 나타난다 */}
      <header className="landing-header" data-scrolled={scrolled}>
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

      {/* 첫 화면: 로그인 화면 그림(빛·3D 그림). 로고 자리에 캐치프레이즈. 3D 그림 → 빛 → 캐치프레이즈 → 버튼 순서로 나타난다 */}
      <section className="landing-first">
        <div className="landing-first-stage">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="landing-hero-light absolute top-[var(--login-light-y)] left-[var(--login-light-left-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-left">
              <img src="/assets/login/light-left.svg" alt="" className="size-full max-w-none" />
            </div>
            <div className="landing-hero-light absolute top-[var(--login-light-y)] left-[var(--login-light-right-x)] h-[var(--login-light-h)] w-[var(--login-light-w)] origin-top-right">
              <img src="/assets/login/light-right.svg" alt="" className="size-full max-w-none -scale-x-100" />
            </div>
          </div>
          <div
            aria-hidden
            className="landing-hero-objects pointer-events-none absolute top-[var(--login-objects-y)] left-[var(--login-objects-x)] size-[var(--login-objects-size)] opacity-[var(--opacity-88)]"
          >
            <img
              src="/assets/login/objects.png"
              alt=""
              className="landing-hero-spin size-full max-w-none [filter:var(--shadow-login-objects)]"
            />
          </div>
          <img
            src="/assets/login/glow.svg"
            alt=""
            aria-hidden
            className="landing-hero-objects pointer-events-none absolute top-[var(--login-glow-y)] left-[var(--login-glow-x)] h-[var(--login-glow-h)] w-[var(--login-glow-w)] max-w-none"
          />
          <h1 className="landing-hero-title">
            한 곳에서 빠르게
            <br />
            정리하는 일정 관리
          </h1>
        </div>
        <StartAction className="landing-first-action" />
        {/* 아래에 내용이 더 있다는 표시. 누르면 사용 흐름으로 내려간다 */}
        <div className="landing-scroll-hint">
          <button type="button" className="landing-scroll-cue" onClick={() => goToStep(0)}>
            스크롤
            <Icon name="mini-arrow-down" size={20} />
          </button>
        </div>
      </section>

      {/* 사용 흐름 (버전 C): 화면에 붙어 있고, 스크롤이 단계를 넘긴다 */}
      <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
        <div ref={stickyRef} className="landing-tour-sticky">
          <div className="landing-tour-grid">
            <div className="landing-tour-text">
              <ol className="landing-steps" aria-label="사용 단계">
                {STEPS.map((s, index) => (
                  <li key={s.tab}>
                    <button
                      type="button"
                      className="landing-step"
                      aria-current={index === step ? "step" : undefined}
                      onClick={() => goToStep(index)}
                    >
                      <span className="landing-step-no">{index + 1}</span>
                      <span className="landing-step-label">{s.tab}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div key={step} className="landing-tour-head">
                <h2 className="landing-title">
                  {current.title[0]}
                  <br />
                  {current.title[1]}
                </h2>
                <p className="landing-tour-body">{current.body}</p>
              </div>
            </div>
            <div className="landing-tour-visual">
              <div className="landing-window-wrap">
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
              <button
                type="button"
                className="landing-scroll-cue landing-tour-next"
                data-visible={step === LAST_STEP}
                tabIndex={step === LAST_STEP ? 0 : -1}
                onClick={scrollToMoments}
              >
                스크롤
                <Icon name="mini-arrow-down" size={20} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section ref={momentsRef} className="landing-moments" data-shown={momentsShown} aria-labelledby="landing-moments-title">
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
        <span className="landing-outro-rings" aria-hidden />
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
