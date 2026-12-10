"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSettings } from "@/lib/settings-store";
import { LandingDemo, type LandingDemoStep } from "./LandingDemo";

/**
 * 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중 — Figma 시안 없음)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 히어로(문구 + 가운데 시작하기) → 사용 흐름(실제 홈 화면이 고정된 채 스크롤에 따라 4단계 시연) → 마무리(시작하기)
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 * 그림은 로그인 화면의 것을 그대로 쓴다 (public/assets/login: 위쪽 빛, 로고, SHALL WE, 3D 그림)
 */
const STEPS = [
  { tab: "쏟아내기", title: "떠오르면 일단 적어요", body: "정해지지 않은 일정도 괜찮아요. 인박스에 채팅하듯 적고 Enter." },
  { tab: "오늘로", title: "오늘 할 일로 끌어와요", body: "인박스에서 투데이로 끌어다 놓으면 날짜가 정해져요." },
  { tab: "시간 배치", title: "시간표에 놓으면 타임블록이 돼요", body: "놓은 자리가 시작 시간이에요. 아래 끝을 당겨 길이를 맞춰요." },
  { tab: "체크", title: "체크하면 어디서나 같이 바뀌어요", body: "진행중, 완료를 누르면 투데이와 시간표에 바로 반영돼요." },
];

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
  const [step, setStep] = useState<LandingDemoStep>(-1);

  // 스크롤 위치 → 단계. 사용 흐름 구간이 화면 위에 닿아 고정되면 0단계부터, 그 뒤로 구간을 단계 수만큼 나눠 넘어간다.
  // 닿기 전에는 화면 창이 살짝 누워 있다가(--landing-tilt 1 → 0) 서서히 선다
  useEffect(() => {
    const tour = tourRef.current;
    if (!tour) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = tour.getBoundingClientRect();
      const vh = window.innerHeight;
      const tilt = Math.min(1, Math.max(0, (rect.top - vh * 0.3) / (vh * 0.5)));
      tour.style.setProperty("--landing-tilt", tilt.toFixed(3));
      const span = (rect.height - vh) / STEPS.length;
      const next = rect.top > vh * 0.12 ? -1 : Math.min(STEPS.length - 1, Math.max(0, Math.floor(-rect.top / span)));
      setStep((prev) => (prev === next ? prev : (next as LandingDemoStep)));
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

  // 단계 탭을 누르면 그 단계가 시작되는 곳으로 스크롤한다
  const goToStep = (index: number) => {
    const tour = tourRef.current;
    if (!tour) return;
    const rect = tour.getBoundingClientRect();
    const span = (rect.height - window.innerHeight) / STEPS.length;
    window.scrollTo({ top: window.scrollY + rect.top + span * index + 2, behavior: "smooth" });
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
          쏟아내고, 끌어다 놓으면
          <br />
          하루가 정리돼요
        </h1>
        <p className="landing-lead">떠오른 일정을 적고, 오늘 할 일로 옮기고, 시간표에 놓기까지. 화면을 옮겨 다니지 않고 한 화면에서 끝나요.</p>
        <div className="landing-action">
          <StartButton />
          <Legal />
        </div>
      </section>

      <section ref={tourRef} className="landing-tour" style={{ "--landing-steps": STEPS.length } as CSSProperties} aria-label="사용 방법">
        <div className="landing-pin">
          <div className="landing-window-wrap">
            <span className="landing-window-glow" aria-hidden />
            <LandingDemo step={step} />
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
