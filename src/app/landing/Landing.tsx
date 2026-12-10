"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "@/lib/settings-store";
import { LandingDemo, type LandingDemoStep } from "./LandingDemo";

/**
 * 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중 — Figma 시안 없음)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 히어로(문구 + 가운데 시작하기) → 사용 흐름(실제 홈 화면이 4단계를 자동으로 되풀이해 시연, 아래 단계 탭으로 골라 봄) → 마무리(시작하기)
 * 문구는 Figma 기획서(02. 일정 관리 서비스 171:89726)의 조사 결과를 사용자 입장의 말로 옮긴 것이다
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 * 그림은 로그인 화면의 것을 그대로 쓴다 (public/assets/login: 위쪽 빛, 로고, SHALL WE, 3D 그림)
 */
const STEPS = [
  { tab: "일단 적기", title: "정해지지 않은 일도 일단 적어 두세요", body: "언제 할지 몰라도 괜찮아요. 채팅하듯 적고 Enter만 누르면 돼요." },
  { tab: "오늘 할 일", title: "오늘 할 것만 골라서 끌어오세요", body: "수정 창을 열 필요 없이, 끌어다 놓으면 날짜가 정해져요." },
  { tab: "시간 정하기", title: "빈 시간에 올려놓으면 계획 끝", body: "다른 일정이 다 보이는 채로 옮겨요. 길어지면 아래 끝을 당기면 돼요." },
  { tab: "체크", title: "한 번 체크하면 어디서나 같이 바뀌어요", body: "목록에서 끝내면 시간표에서도 끝. 두 군데를 따로 고칠 일이 없어요." },
];
/** 한 단계의 시연이 끝난 뒤 다음 단계로 넘어가기까지 (끝 모습을 잠깐 보여 준다) */
const HOLD = 1600;

function StartButton() {
  const { signIn } = useSettings();
  return (
    <button type="button" className="landing-cta" onClick={() => void signIn()}>
      <img src="/assets/login/google.svg" alt="" aria-hidden />
      Google로 시작하기
    </button>
  );
}

/** 버튼 아래 안내 문구 (로그인 화면과 같은 뜻) */
function Legal() {
  return (
    <p className="landing-legal">
      로그인하면 <span>이용약관</span>에 동의하고 <Link href="/privacy">개인정보처리방침</Link>을 확인한 것으로 봅니다.
    </p>
  );
}

export function Landing() {
  const { signIn } = useSettings();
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
      const tilt = Math.min(1, Math.max(0, (tour.getBoundingClientRect().top - vh * 0.3) / (vh * 0.5)));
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
      <div className="landing-lights" aria-hidden>
        <div className="landing-light" data-side="left">
          <img src="/assets/login/light-left.svg" alt="" />
        </div>
        <div className="landing-light" data-side="right">
          <img src="/assets/login/light-right.svg" alt="" />
        </div>
      </div>

      <header className="landing-nav">
        <img src="/assets/login/logo.svg" alt="Shellin" className="landing-logo" />
        <button type="button" className="landing-nav-button" onClick={() => void signIn()}>
          시작하기
        </button>
      </header>

      <section className="landing-hero">
        <img src="/assets/login/shall-we.svg" alt="Shall we" className="landing-eyebrow" />
        <h1 className="landing-display">
          캘린더 옆 메모장,
          <br />
          이제 닫아도 돼요
        </h1>
        <p className="landing-lead">아직 정해지지 않은 일은 일단 적어 두고, 오늘 할 일로 끌어오고, 시간표에 놓기까지. 여기저기 옮겨 적지 않고 한 화면에서 끝나요.</p>
        <div className="landing-action">
          <StartButton />
          <Legal />
        </div>
      </section>

      <section ref={tourRef} className="landing-tour" aria-label="사용 방법">
        <div className="landing-pin">
          <div ref={windowRef} className="landing-window-wrap">
            <span className="landing-window-glow" aria-hidden />
            <LandingDemo step={step} replay={replay} onDone={() => setDone(true)} />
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
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-outro">
        <div className="landing-outro-objects" aria-hidden>
          <img src="/assets/login/objects.png" alt="" className="animate-login-objects-spin" />
        </div>
        <img src="/assets/login/glow.svg" alt="" aria-hidden className="landing-outro-shade" />
        <div className="landing-outro-content">
          <h2 className="landing-outro-title">
            지금 떠오른 일정부터
            <br />
            쏟아내 보세요
          </h2>
          <div className="landing-action">
            <StartButton />
            <Legal />
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <span>© 2026 Shellin</span>
        <Link href="/privacy">개인정보처리방침</Link>
      </footer>
    </main>
  );
}
