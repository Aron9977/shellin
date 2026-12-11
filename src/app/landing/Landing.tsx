"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { useSettings } from "@/lib/settings-store";
import { LANDING_SCENE_COUNT, LandingDemo, type LandingDemoScene } from "./LandingDemo";
import { LandingScenes } from "./LandingScenes";

/**
 * 랜딩 페이지 (PRD 5장 "랜딩 페이지". Figma 479:213110, 2026-12-11)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 위쪽 막대(로고 · 시작하기. 늘 고정, 스크롤하면 경계선·그림자)
 *   / 첫 화면(3D 그림 + 캐치프레이즈 + 시작하기, 아래에 실제 홈 화면이 걸쳐 있다가 아래로 옅어진다. 맨 아래 ↓)
 *   → 사용 흐름(왼쪽 화면 창 + 재생 막대 + 이전·다음, 오른쪽 제목·문구·번호 단계. 화면에 보이면 1 → 4단계를 저절로 재생하고,
 *     안 보이면 멈춘다)
 *   → 장점 세 가지(LandingScenes, 아코디언. 스크롤할수록 위에서부터 하나씩 펼쳐진다)
 *   → 마무리(첫 화면과 같은 3D 그림 + 문구 + 시작하기, 뒤에 옅은 동심원) → 아래 줄(© · 개인정보처리방침)
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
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
/** 이 장면 뒤에는 쉬지 않고 바로 다음 장면으로 (1단계: 인박스 켜기 → 입력 → 적은 일정이 목록 맨 위에 뜨는 것까지 끊김 없이) */
const NO_HOLD_AFTER: readonly number[] = [0, 1];
/** 재생 막대가 한 장면을 채우는 데 걸리는 시간의 첫 추정값(ms). 한 번 재생하면 실제로 걸린 시간으로 바뀐다 */
const SCENE_MS_GUESS = [1300, 3600, 7200, 6400, 3600, 7400, 5200, 6200, 5400];

/** 시작하기 버튼 (Figma Solid Button Primary · Large, Google 아이콘). 약관·개인정보처리방침 안내는 아래 줄에 둔다 */
function StartAction({ className }: { className?: string }) {
  const { signIn } = useSettings();
  return (
    <button type="button" onClick={() => void signIn()} className={`landing-start interaction ${className ?? ""}`}>
      <img src="/assets/login/google.svg" alt="" aria-hidden className="size-icon-lg" />
      <span className="typo-body-2-bold">Google로 시작하기</span>
    </button>
  );
}

/** 위쪽 막대의 시작하기 버튼 (Figma Solid Button Primary · Medium, 아이콘 없음) */
function HeaderStart() {
  const { signIn } = useSettings();
  return (
    <button type="button" onClick={() => void signIn()} className="landing-start interaction" data-size="medium">
      <span className="typo-label-1-bold">시작하기</span>
    </button>
  );
}

/** 3D 그림 + 그 아래 빛 번짐 + 큰 문구 + 시작하기 (첫 화면과 마무리가 같은 배치를 쓴다) */
function Spotlight({ title, className, children }: { title: ReactNode; className: string; children?: ReactNode }) {
  return (
    <div className={`landing-spot ${className}`}>
      <div aria-hidden className="landing-spot-objects">
        <img src="/assets/login/objects.png" alt="" className="landing-spot-spin [filter:var(--shadow-login-objects)]" />
      </div>
      <img src="/assets/login/glow.svg" alt="" aria-hidden className="landing-spot-glow" />
      {children}
      <div className="landing-spot-title">{title}</div>
      <StartAction className="landing-spot-action" />
    </div>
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
  // 제목 위 세로선은 처음 보일 때 한 번만 그린다
  const [lineShown, setLineShown] = useState(false);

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
    setLineShown(true);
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
      NO_HOLD_AFTER.includes(scene) ? 0 : stepOf(next) === stepOf(scene) ? HOLD : HOLD_STEP,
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
  // 단계 번호·이전·다음을 누르면 그 단계의 처음부터 보여 주고, 거기서부터 다시 자동으로 이어 간다
  const goToScene = (index: number) => {
    setDone(false);
    setScene(index as LandingDemoScene);
    setReplay((n) => n + 1);
  };
  const active = stepOf(scene);
  const current = STEPS[active];
  const goToStep = (index: number) => goToScene(STEPS[(index + STEPS.length) % STEPS.length].scenes[0]);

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
          <img src="/assets/landing/logo.svg" alt="Shellin" />
        </button>
        <HeaderStart />
      </header>

      {/* 첫 화면: 3D 그림 → 캐치프레이즈 → 버튼 순서로 나타나고, 아래에 실제 홈 화면이 걸쳐 있다가 옅어진다 */}
      <section className="landing-first">
        <span className="landing-first-light" aria-hidden />
        <Spotlight
          className="landing-first-spot"
          title={
            <h1 className="landing-big-title">
              한 곳에서 빠르게
              <br />
              정리하는 일정 관리
            </h1>
          }
        />
        <div className="landing-first-preview" aria-hidden>
          <LandingDemo scene={-1} tab="control" />
        </div>
        <span className="landing-first-fade" aria-hidden />
        {/* 아래에 내용이 더 있다는 표시. 누르면 사용 흐름으로 내려간다 */}
        <button
          type="button"
          className="landing-scroll-cue"
          data-hidden={scrolled}
          aria-label="사용 방법 보기"
          onClick={() => tourRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          <Icon name="mini-arrow-down" size={20} />
        </button>
      </section>

      {/* 사용 흐름 + 장점 세 가지: 한 바탕(background/alternative) 위에 */}
      <div className="landing-middle">
        <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
          <div className="landing-tour-grid">
            <div className="landing-tour-visual">
              <div className="landing-tour-screen">
                <div ref={windowRef} className="landing-window-wrap">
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
              <div className="landing-tour-nav">
                <IconButton variant="secondary" label="이전 단계" icon="arrows-left" onClick={() => goToStep(active - 1)} />
                <IconButton variant="secondary" label="다음 단계" icon="arrows-right" onClick={() => goToStep(active + 1)} />
              </div>
            </div>
            <div className="landing-tour-text">
              {/* 세로선: 처음 보일 때 한 번 내려오고 사라진다 (그 뒤로는 다시 그리지 않는다) */}
              {lineShown && <span className="landing-tour-line" aria-hidden />}
              <div key={active} className="landing-tour-head">
                <h2 className="landing-tour-title">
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
                      onClick={() => goToStep(index)}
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

        <section className="landing-moments" aria-label="장점">
          <LandingScenes />
        </section>
      </div>

      {/* 마무리: 첫 화면과 같은 3D 그림 + 문구 + 시작하기. 뒤에 옅은 동심원이 천천히 퍼진다 */}
      <section className="landing-outro">
        <Spotlight
          className="landing-outro-spot"
          title={
            <h2 className="landing-big-title">
              머릿속에 있는 일정
              <br />
              지금 바로 꺼내 보세요
            </h2>
          }
        >
          <span className="landing-outro-rings" aria-hidden>
            {[0, 1, 2, 3, 4].map((ring) => (
              <span key={ring} style={{ ["--ring" as string]: ring }} />
            ))}
          </span>
        </Spotlight>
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
