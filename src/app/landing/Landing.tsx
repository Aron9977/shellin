"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSettings } from "@/lib/settings-store";
import { LandingDemo, type LandingDemoStep } from "./LandingDemo";
import { LandingScenes } from "./LandingScenes";

/**
 * 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중 — Figma 시안 없음)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 첫 화면(로그인 화면 디자인 그대로, "SHALL WE"만 뺌) → 아래로 내리면 사용 흐름(실제 홈 화면이 4단계를 자동으로 되풀이해 시연,
 *   단계마다 사용자 말풍선, 아래 단계 탭으로 골라 봄) → 이럴 때 이렇게(LandingScenes) → 마무리(시작하기)
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 첫 화면은 app/login/page.tsx와 같은 그림·좌표·등장 모션을 쓴다 (component-values.css --login-*, globals.css animate-login-*).
 *   로그인 화면을 고치면 여기도 같이 고친다. 버튼 문구만 "Google로 시작하기"다.
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 * 문구와 말풍선은 Figma 기획서(02. 일정 관리 서비스 171:89726)의 조사 결과를 사용자 입장의 말로 옮긴 것이다
 */
const STEPS = [
  { tab: "일단 적기", title: "정해지지 않은 일도 일단 적어 두세요", body: "언제 할지 몰라도 괜찮아요. 채팅하듯 적고 Enter만 누르면 돼요." },
  { tab: "오늘 할 일", title: "오늘 할 것만 골라서 끌어오세요", body: "수정 창을 열 필요 없이, 끌어다 놓으면 날짜가 정해져요." },
  { tab: "시간 정하기", title: "빈 시간에 올려놓으면 계획 끝", body: "다른 일정이 다 보이는 채로 옮겨요. 길어지면 아래 끝을 당기면 돼요." },
  { tab: "체크", title: "한 번 체크하면 어디서나 같이 바뀌어요", body: "목록에서 끝내면 시간표에서도 끝. 두 군데를 따로 고칠 일이 없어요." },
];
/** 한 단계의 시연이 끝난 뒤 다음 단계로 넘어가기까지 (끝 모습을 잠깐 보여 준다) */
const HOLD = 1600;


/**
 * 단계마다 화면 창 위에 띄우는 사용자 말풍선. 자리는 화면 창 대비 %(x, y)로, 지금 단계에서 어두워진 패널 위에 둔다.
 * delay·until은 단계가 시작된 뒤 나타나고 사라지는 때(ms)로, LandingDemo의 시연 순서에 맞춘 값이다
 */
type Say = { text: string; x: string; y: string; tail: "left" | "right"; delay: number; until?: number };
const SAYS: Say[][] = [
  [{ text: "까먹기 전에 일단 다 적어 두자", x: "25%", y: "76%", tail: "left", delay: 500 }],
  [{ text: "회의 자료는 오늘 해야겠다", x: "47.5%", y: "27%", tail: "left", delay: 500 }],
  [
    { text: "오후 2시가 비네, 그때 하자", x: "4.5%", y: "36%", tail: "right", delay: 500 },
    { text: "한 시간으론 모자라겠다", x: "79%", y: "56%", tail: "left", delay: 3900 },
  ],
  [
    { text: "시안 정리, 지금 시작!", x: "4.5%", y: "36%", tail: "right", delay: 500, until: 3000 },
    { text: "끝! 하나 지웠다", x: "4.5%", y: "36%", tail: "right", delay: 3300 },
  ],
];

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
      <p className="w-full text-center typo-caption-1-tabular-regular leading-[var(--leading-login-legal)] text-label-alternative">
        로그인하면 <span className="text-label-neutral">이용약관</span>에 동의하고
        <br />
        <Link href="/privacy" className="text-label-neutral hover:underline">
          개인정보처리방침
        </Link>
        을 확인한 것으로 봅니다.
      </p>
    </div>
  );
}

export function Landing() {
  const tourRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<LandingDemoStep>(-1);
  const [replay, setReplay] = useState(0);
  // 화면 창이 화면에 보이는지, 지금 단계의 시연이 끝났는지
  const [inView, setInView] = useState(false);
  const [done, setDone] = useState(false);

  // 화면 창은 살짝 누워 있다가(--landing-tilt 1 → 0) 스크롤해 올라오면 서서히 선다
  useEffect(() => {
    const tour = tourRef.current;
    if (!tour) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = windowRef.current?.getBoundingClientRect().top ?? 0;
      const tilt = Math.min(1, Math.max(0, (top - vh * 0.4) / (vh * 0.5)));
      tour.style.setProperty("--landing-tilt", tilt.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // 자동 재생: 화면 창이 보이면 0단계부터 시작하고, 한 단계가 끝나면 잠깐 뒤 다음 단계로 넘어간다 (마지막 다음은 처음).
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
    if (step < 0) {
      setStep(0);
      return;
    }
    if (!done) return;
    const timer = setTimeout(() => {
      setDone(false);
      setStep(((step + 1) % STEPS.length) as LandingDemoStep);
    }, HOLD);
    return () => clearTimeout(timer);
  }, [inView, step, done]);

  // 단계 탭(토글)을 누르면 그 단계를 처음부터 보여 주고, 거기서부터 다시 자동으로 이어 간다
  const goToStep = (index: number) => {
    setDone(false);
    setStep(index as LandingDemoStep);
    setReplay((n) => n + 1);
  };

  const active = Math.max(0, step);

  return (
    <main className="landing">
      {/* 첫 화면: 로그인 화면 디자인 그대로 (app/login/page.tsx와 같은 레이어·좌표·등장 모션, "SHALL WE"만 뺌) */}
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
          <h1 className="absolute top-[var(--login-logo-y)] left-[var(--login-logo-x)] m-0 animate-login-logo">
            <img src="/assets/login/logo.svg" alt="Shellin" className="h-[var(--login-logo-h)] w-[var(--login-logo-w)] max-w-none" />
          </h1>
        </div>
        <StartAction className="landing-first-action animate-login-action" />
        {/* 아래에 내용이 더 있다는 표시. 누르면 사용 흐름으로 내려간다 */}
        <button type="button" className="landing-scroll-hint" onClick={() => tourRef.current?.scrollIntoView({ behavior: "smooth" })}>
          어떻게 쓰는지 보기
          <Icon name="mini-arrow-down" size={16} />
        </button>
      </section>

      <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
        <div className="landing-intro">
          <h2 className="landing-display">
            캘린더 옆 메모장,
            <br />
            이제 닫아도 돼요
          </h2>
          <p className="landing-lead">
            아직 정해지지 않은 일은 일단 적어 두고, 오늘 할 일로 끌어오고, 시간표에 놓기까지. 여기저기 옮겨 적지 않고 한 화면에서 끝나요.
          </p>
        </div>
        <div className="landing-pin">
          <div ref={windowRef} className="landing-window-wrap">
            <span className="landing-window-glow" aria-hidden />
            <LandingDemo step={step} replay={replay} onDone={() => setDone(true)} />
            {/* 이 단계에서 사용자가 할 법한 말 */}
            {step >= 0 &&
              SAYS[step].map((say, index) => (
                <p
                  key={`${step}-${replay}-${index}`}
                  className="landing-say landing-say-float"
                  data-tail={say.tail}
                  data-leaves={say.until !== undefined}
                  style={
                    {
                      "--landing-say-x": say.x,
                      "--landing-say-y": say.y,
                      "--landing-say-delay": `${say.delay}ms`,
                      "--landing-say-until": `${say.until ?? 0}ms`,
                    } as CSSProperties
                  }
                >
                  {say.text}
                </p>
              ))}
          </div>
          <nav className="landing-steps" aria-label="사용 단계">
            {STEPS.map((s, index) => (
              <button
                key={s.tab}
                type="button"
                className="landing-step-tab"
                aria-current={index === active ? "step" : undefined}
                onClick={() => goToStep(index)}
              >
                <span>{index + 1}</span>
                {s.tab}
              </button>
            ))}
          </nav>
          <div className="landing-captions">
            {STEPS.map((s, index) => (
              <div key={s.tab} className="landing-caption" data-active={index === active}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-moments" aria-labelledby="landing-moments-title">
        <div className="landing-intro">
          <h2 id="landing-moments-title" className="landing-title">
            이럴 때, 이렇게 써요
          </h2>
          <p className="landing-lead">하루를 보내다 보면 꼭 만나는 순간들이에요.</p>
        </div>
        <LandingScenes />
      </section>

      <section className="landing-outro">
        <span className="landing-outro-glow" aria-hidden />
        <h2 className="landing-title">
          지금 머릿속에 있는 일부터
          <br />
          적어 보세요
        </h2>
        <StartAction className="landing-outro-action" />
      </section>

      <footer className="landing-footer">
        <span>© 2026 Shellin</span>
        <Link href="/privacy">개인정보처리방침</Link>
      </footer>
    </main>
  );
}
