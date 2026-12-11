"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSettings } from "@/lib/settings-store";
import { LANDING_SCENE_COUNT, LandingDemo, type LandingDemoScene } from "./LandingDemo";
import { LandingScenes } from "./LandingScenes";

/**
 * 랜딩 페이지 (PRD 5장 "랜딩 페이지". Figma 시안 없음 — Claude Design 와이어프레임 "최종본 · 랜딩 페이지", 2026-12-11 수정본)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 위쪽 막대(로고 · 시작하기. 늘 고정, 스크롤하면 경계선·그림자)
 *   / 첫 화면(로그인 화면 그림에 로고 자리는 캐치프레이즈, 아래 "스크롤 ↓")
 *   → 사용 흐름(왼쪽 화면 창 + 아래 재생 막대, 오른쪽 제목·문구·번호 단계. 화면에 보이면 1 → 4단계를 저절로 재생하고,
 *     안 보이면 멈춘다. 배경이 조금 어두워졌다가 아래로 갈수록 다시 옅어진다)
 *   → 장점 세 가지(LandingScenes, 가로로 긴 상자가 위에서 아래로. 스크롤 위치에 있는 상자만 밝게 움직인다)
 *   → 마무리(가운데로 모이는 빛 · 퍼지는 동심원 + 시작하기) → 아래 줄(© · 개인정보처리방침)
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
const stepOf = (scene: number) => Math.max(0, STEPS.findIndex((s) => (s.scenes as readonly number[]).includes(scene)));
/** 장면이 끝난 뒤 다음 장면으로 넘어가기까지 (끝 모습을 잠깐 보여 준다). 단계가 바뀔 때는 조금 더 길게 */
const HOLD = 700;
const HOLD_STEP = 1600;
/** 재생 막대가 한 장면을 채우는 데 걸리는 시간의 첫 추정값(ms). 한 번 재생하면 실제로 걸린 시간으로 바뀐다 */
const SCENE_MS_GUESS = [5200, 7600, 5200, 6400, 3200, 7400, 5200, 6200, 5400];

/** 시작하기 버튼. 로그인 화면(app/login/page.tsx)의 버튼과 같은 모양이다. 약관·개인정보처리방침 안내는 아래 줄에 둔다 */
function StartAction({ className }: { className?: string }) {
  const { signIn } = useSettings();
  return (
    <div className={`flex w-[var(--login-action-w)] flex-col items-start ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => void signIn()}
        className="interaction flex h-control-xl w-full cursor-pointer items-center justify-center gap-6 overflow-clip rounded-lg bg-fill-normal px-xl backdrop-blur-[var(--blur-chrome)]"
      >
        <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-sm" />
        <span className="typo-body-2-bold text-label-neutral">Google로 시작하기</span>
      </button>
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
  const barRef = useRef<HTMLSpanElement>(null);
  const sceneMs = useRef<number[]>([...SCENE_MS_GUESS]);
  const sceneStart = useRef(0);
  const [scene, setScene] = useState<LandingDemoScene>(-1);
  const [replay, setReplay] = useState(0);
  // 화면 창이 화면에 보이는지, 지금 장면의 시연이 끝났는지
  const [inView, setInView] = useState(false);
  const [done, setDone] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // 위쪽 막대: 맨 위가 아니면 경계선·그림자
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // 화면 창이 보이는지. 안 보이면 멈추고, 다시 보이면 지금 장면을 처음부터 이어 간다
  useEffect(() => {
    const target = windowRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView) return;
    setDone(false);
    if (scene < 0) setScene(0);
    else setReplay((n) => n + 1);
    // 다시 보일 때만 다시 시작한다 (scene이 바뀔 때는 아래 자동 재생이 맡는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  // 자동 재생: 한 장면이 끝나면 잠깐 뒤 다음 장면으로 (마지막 다음은 처음). 안 보이는 동안에는 넘기지 않는다
  useEffect(() => {
    if (!inView || !done || scene < 0) return;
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

  // 재생 막대: 1 → 4단계 전체에서 지금 어디쯤인지 하얀 선이 옆으로 채워진다. 멈추면 선도 멈춘다
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || scene < 0) return;
    const at = (fraction: number) => bar.style.setProperty("--landing-play", ((scene + fraction) / LANDING_SCENE_COUNT).toFixed(4));
    if (done) {
      at(1);
      return;
    }
    if (!inView) return;
    sceneStart.current = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      at(Math.min(0.97, (now - sceneStart.current) / sceneMs.current[scene]));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [scene, replay, inView, done]);

  const onSceneDone = (finished: LandingDemoScene) => {
    if (finished >= 0) sceneMs.current[finished] = Math.max(1000, performance.now() - sceneStart.current);
    setDone(true);
  };
  // 단계 번호를 누르면 그 단계의 처음부터 보여 주고, 거기서부터 다시 자동으로 이어 간다
  const goToScene = (index: number) => {
    setDone(false);
    setScene(index as LandingDemoScene);
    setReplay((n) => n + 1);
  };

  const active = stepOf(scene);
  const current = STEPS[active];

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
          <button
            type="button"
            className="landing-scroll-cue"
            onClick={() => tourRef.current?.scrollIntoView({ behavior: "smooth" })}
          >
            스크롤
            <Icon name="mini-arrow-down" size={20} />
          </button>
        </div>
      </section>

      {/* 사용 흐름: 왼쪽 화면 창 + 재생 막대, 오른쪽 제목·문구 → 번호 단계 */}
      <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
        <div className="landing-tour-grid">
          <div className="landing-tour-visual">
            <div ref={windowRef} className="landing-window-wrap">
              <span className="landing-window-glow" aria-hidden />
              <LandingDemo scene={scene} replay={replay} onDone={onSceneDone} />
            </div>
            <span
              ref={barRef}
              className="landing-play"
              data-paused={!inView}
              role="progressbar"
              aria-label="시연 재생"
              aria-valuemin={0}
              aria-valuemax={STEPS.length}
              aria-valuenow={active + 1}
            />
          </div>
          <div className="landing-tour-text">
            <div key={active} className="landing-tour-head">
              <h2 className="landing-title">
                {current.title[0]}
                <br />
                {current.title[1]}
              </h2>
              <p className="landing-tour-body">{current.body}</p>
            </div>
            <ol className="landing-steps" aria-label="사용 단계">
              {STEPS.map((s, index) => (
                <li key={s.tab}>
                  <button
                    type="button"
                    className="landing-step"
                    aria-current={index === active ? "step" : undefined}
                    onClick={() => goToScene(s.scenes[0])}
                  >
                    <span className="landing-step-no">{index + 1}</span>
                    <span className="landing-step-label">{s.tab}</span>
                  </button>
                </li>
              ))}
            </ol>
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
        <span className="landing-outro-rings" aria-hidden />
        <span className="landing-outro-rings" data-late="true" aria-hidden />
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
        <Link href="/privacy" className="landing-footer-privacy">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}
