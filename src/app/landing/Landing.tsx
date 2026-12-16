"use client";
/* eslint-disable @next/next/no-img-element -- 로그인 화면과 같은 고정 그림(SVG·PNG)을 정해진 크기 그대로 쓴다 */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { trackLandingDemo } from "@/lib/analytics";
import { useSettings } from "@/lib/settings-store";
import { LANDING_SCENE_COUNT, LandingDemo, type LandingDemoScene } from "./LandingDemo";

/**
 * 랜딩 페이지 (PRD 5장 "랜딩 페이지". Figma 479:213110, 2026-12-11)
 * 로그인하지 않고 홈 주소(/)로 오면 홈 대신 이 화면을 보여 준다 (app/page.tsx). /landing은 로그인 여부와 상관없이 늘 이 화면(디자인 확인용).
 * 구성: 위쪽 막대(로고 · 시작하기. 늘 고정, 스크롤하면 경계선·그림자)
 *   / 첫 화면(3D 그림 + 캐치프레이즈 + 시작하기, 아래에 실제 홈 화면이 걸쳐 있다가 아래로 옅어진다. 맨 아래 ↓)
 *   → 사용 흐름(왼쪽 화면 창 + 재생 막대 + 이전·다음, 오른쪽 제목·문구·번호 단계. 구간이 화면에 붙어 있는 동안
 *     스크롤 한 번에 한 단계씩 딱 넘어간다(1 → 4, 4단계 다음 스크롤은 아래 구간으로). 단계 안 장면은 저절로 재생하고, 안 보이면 멈춘다)
 *   (장점 세 가지 LandingScenes는 다듬는 중이라 지금은 그리지 않는다)
 *   → 마무리(첫 화면과 같은 3D 그림 + 문구 + 시작하기, 뒤에 옅은 동심원) → 아래 줄(© · 개인정보처리방침)
 *   시작하기 = 구글 로그인(lib/settings-store signIn). 로그인하면 홈으로 간다.
 * 색은 시맨틱 토큰, 글꼴은 Pretendard. 크기·모션은 styles/landing.css (이 화면 전용 값)
 */
const STEPS = [
  { tab: "일단 적기", title: ["머릿속이 복잡할 땐,", "일단 쏟아내기"], body: "떠오르는 대로 적고 Enter", scenes: [0, 1, 2] },
  { tab: "하루의 시작", title: ["오늘 뭐 하지?", "골라서 쏙 옮기기"], body: "오늘 투두에 끌어다 놔 하루를 완성해요", scenes: [3, 4] },
  { tab: "시간 정하기", title: ["언제 하지?", "빈 시간에 툭 놓기"], body: "언제 할지도 한눈에 보며 조정해요", scenes: [5, 6] },
  { tab: "체크", title: ["진행 중인 일정까지", "팔로우업"], body: "못 끝낸 일은 내일로 따라와요", scenes: [7, 8] },
] as const;
/** 사용 흐름이 화면에 붙는 길의 시작 위치와 길이(스크롤). 좁은 화면처럼 붙지 않으면 null */
function stepSpan(track: HTMLElement | null, tour: HTMLElement | null) {
  if (!track || !tour || getComputedStyle(tour).position !== "sticky") return null;
  const travel = track.offsetHeight - window.innerHeight;
  return travel > 0 ? { top: track.getBoundingClientRect().top + window.scrollY, travel } : null;
}
/** 단계 안에서 장면 scene의 ms째가 단계 전체의 몇 %인지 (재생 막대) */
function stepFraction(sceneMs: number[], scene: number, ms: number) {
  const list = STEPS[stepOf(scene)].scenes as readonly number[];
  const total = list.reduce((sum, s) => sum + sceneMs[s], 0);
  const before = list.slice(0, list.indexOf(scene)).reduce((sum, s) => sum + sceneMs[s], 0);
  return Math.min(1, (before + Math.min(ms, sceneMs[scene])) / total);
}
/** 단계 안의 위치(0~1) → 장면과 장면 안 ms (재생 막대로 옮길 때) */
function sceneAt(sceneMs: number[], step: number, fraction: number) {
  const list = STEPS[step].scenes as readonly number[];
  let left = fraction * list.reduce((sum, s) => sum + sceneMs[s], 0);
  for (const s of list) {
    if (left < sceneMs[s] || s === list[list.length - 1]) {
      return { scene: s as LandingDemoScene, ms: Math.max(0, Math.round(Math.min(left, sceneMs[s] - 300))) };
    }
    left -= sceneMs[s];
  }
  return { scene: list[0] as LandingDemoScene, ms: 0 };
}
const stepOf = (scene: number) => Math.max(0, STEPS.findIndex((s) => (s.scenes as readonly number[]).includes(scene)));
/** 장면이 끝난 뒤 다음 장면으로 넘어가기까지 (끝 모습을 잠깐 보여 준다). 단계가 바뀔 때는 조금 더 길게 */
const HOLD = 700;
// 사용 흐름에 도착하면 세로선 → 제목·단계 목록 → 화면 창(시연) 순서로 나타난다. 이만큼 뒤에 화면 창을 보이고 시연을 시작한다
const TEXT_FIRST_MS = 1200;
// 화면 창이 나타난 뒤 처음 모습을 보여 주며 기다렸다가 시연을 시작한다
const PLAY_AFTER_MS = 2000;
// 한 단계의 시연이 끝나면 이만큼(초) 세고 다음 단계로 넘어간다. 화면 창 오른쪽 아래에 남은 초를 띄운다
const NEXT_STEP_SECONDS = 3;
/** 이 장면 뒤에는 쉬지 않고 바로 다음 장면으로 (1단계: 인박스 켜기 → 입력 → 적은 일정이 목록 맨 위에 뜨는 것까지 끊김 없이) */
const NO_HOLD_AFTER: readonly number[] = [0, 1];
/** 재생 막대가 한 장면을 채우는 데 걸리는 시간(ms). 2026-12-14 실제로 재생해 잰 값이다 (한 번 재생하면 그때 걸린 시간으로 다시 맞춘다).
 * 예전 추정값은 4단계 8번 장면(다음 날 넘어가기)을 3초쯤 짧게 잡아, 화면은 아직 재생 중인데 막대가 끝에서 멈춰 있었다.
 * LandingDemo의 장면 시연(기다림·커서 이동 시간)을 바꾸면 다시 재서 맞춘다 */
const SCENE_MS_GUESS = [700, 5100, 5700, 5600, 4000, 8800, 5800, 5300, 8600];

/** 시작하기 버튼 (Figma Solid Button Primary · Large, 아이콘 없음). 약관·개인정보처리방침 안내는 아래 줄에 둔다 */
function StartAction({ className }: { className?: string }) {
  const { signIn } = useSettings();
  return (
    <button type="button" onClick={() => void signIn()} className={`landing-start interaction ${className ?? ""}`}>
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
  const firstRef = useRef<HTMLElement>(null);
  const tourRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // 스크롤로 단계를 고를 때 지금 단계를 바로 읽는다. 버튼·휠로 옮겨 가는 동안에는 가는 곳(targetStep)을 기억해 지나가는 단계를 건너뛴다
  const activeRef = useRef(0);
  const targetStep = useRef<number | null>(null);
  // 이 시각까지 들어오는 휠은 받지 않는다 (단계를 넘긴 직후의 트랙패드 관성)
  const wheelLock = useRef(0);
  const windowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sceneMs = useRef<number[]>([...SCENE_MS_GUESS]);
  // 시연 화면의 시계 (지금 장면에서 몇 ms째인지). 재생 막대가 읽는다
  const clockRef = useRef<(() => number) | null>(null);
  // 화면 창을 눌러 멈췄는지, 재생 막대로 옮긴 장면 안 위치(ms), 막대를 끄는 중인지
  const [userPaused, setUserPaused] = useState(false);
  const [startAt, setStartAt] = useState(0);
  const dragging = useRef(false);
  const [scene, setScene] = useState<LandingDemoScene>(-1);
  const [replay, setReplay] = useState(0);
  // 화면 창이 보이는지(seen), 구간에 도착해 화면에 딱 붙었는지(arrived), 지금 장면의 시연이 끝났는지.
  // 시연은 도착한 뒤에 시작한다 (구간이 붙지 않는 좁은 화면은 보이면 바로)
  const [seen, setSeen] = useState(false);
  const [arrived, setArrived] = useState(false);
  const arrivedRef = useRef(false);
  // 도착할 때마다 글(제목·문구)이 위에서 내려오며 다시 나타난다
  const [arriveKey, setArriveKey] = useState(0);
  // 도착한 뒤 글이 먼저 나오고 나서 화면 창을 보인다 (글 보고 → 시연 보고)
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!arrived) {
      setShown(false);
      return;
    }
    const timer = setTimeout(() => setShown(true), TEXT_FIRST_MS);
    return () => clearTimeout(timer);
  }, [arrived]);
  const inView = seen && arrived && shown;
  // 화면 창이 나타나고 PLAY_AFTER_MS 뒤부터 시연한다 (그 전에는 장면의 처음 모습에서 멈춰 둔다)
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!shown) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setPlaying(true), PLAY_AFTER_MS);
    return () => clearTimeout(timer);
  }, [shown]);
  const live = inView && playing && !userPaused;
  // 사용 흐름에 닿기 전까지는 화면 아래 ↓를 계속 띄워 스크롤을 이끈다
  const [beforeTour, setBeforeTour] = useState(true);
  // 사용 흐름 구간을 지나 아래로 내려갔는지 (그러면 끝 ↓를 숨긴다)
  const [pastTour, setPastTour] = useState(false);
  const beforeTourRef = useRef(true);
  const [done, setDone] = useState(false);
  // 제목·문구가 나타나는 방식. 나타날 때 정하고 그 뒤에는 바꾸지 않는다(바꾸면 애니메이션이 다시 돌아 제목이 두 번 뜬다).
  // drop: 도착할 때 세로선을 따라 위에서 내려옴. swap: 단계가 바뀔 때 차례로 또렷해지며 올라옴
  const [headIn, setHeadIn] = useState<"drop" | "swap">("drop");
  const justArrived = useRef(false);
  const [scrolled, setScrolled] = useState(false);

  // 새로고침하면 브라우저가 기억한 스크롤 자리 대신 늘 맨 위(첫 화면)부터 보여 준다
  useEffect(() => {
    if (!("scrollRestoration" in history)) return window.scrollTo(0, 0);
    const before = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    return () => {
      history.scrollRestoration = before;
    };
  }, []);

  // 위쪽 막대: 맨 위가 아니면 경계선·그림자
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 4);
      // 첫 화면의 홈 미리보기: 내릴수록 커져서 화면이 더 많이 보이고 둘레 바탕은 줄어든다 (0 → 1, 500px 동안)
      firstRef.current?.style.setProperty("--landing-first-scroll", Math.min(1, window.scrollY / 500).toFixed(3));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // 화면 창이 보이는지. 안 보이면 멈추고, 다시 보이면 지금 장면을 처음부터 이어 간다
  useEffect(() => {
    const target = windowRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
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

  // 자동 재생: 한 장면이 끝나면 잠깐 뒤 같은 단계의 다음 장면으로. 안 보이거나 멈춘 동안에는 넘기지 않는다.
  // 단계의 마지막 장면이 끝나면 아래 카운트다운이 다음 단계로 넘긴다
  useEffect(() => {
    if (!live || !done || scene < 0) return;
    const next = ((scene + 1) % LANDING_SCENE_COUNT) as LandingDemoScene;
    if (stepOf(next) !== stepOf(scene)) return;
    const timer = setTimeout(
      () => {
        setDone(false);
        setScene(next);
      },
      NO_HOLD_AFTER.includes(scene) ? 0 : HOLD,
    );
    return () => clearTimeout(timer);
  }, [live, scene, done]);

  // 재생 막대: 지금 단계 안에서 어디쯤인지 하얀 선이 옆으로 채워진다. 단계가 바뀌면 처음(왼쪽)부터. 멈추면 선도 멈춘다
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || scene < 0) return;
    const at = (ms: number) => {
      if (!dragging.current) bar.style.setProperty("--landing-play", stepFraction(sceneMs.current, scene, ms).toFixed(4));
    };
    if (done) {
      at(Infinity);
      return;
    }
    const clock = () => Math.min(clockRef.current?.() ?? 0, sceneMs.current[scene] * 0.97);
    at(clock());
    if (!live) return;
    let frame = requestAnimationFrame(function tick() {
      at(clock());
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [scene, replay, live, done, startAt]);

  const onSceneDone = (finished: LandingDemoScene) => {
    if (finished >= 0) sceneMs.current[finished] = Math.max(1000, clockRef.current?.() ?? sceneMs.current[finished]);
    setDone(true);
  };
  // 단계 번호·이전·다음을 누르면 그 단계의 처음부터 보여 주고, 거기서부터 다시 자동으로 이어 간다
  const goToScene = (index: number) => {
    if (!justArrived.current) setHeadIn("swap");
    setDone(false);
    setUserPaused(false);
    setStartAt(0);
    setScene(index as LandingDemoScene);
    setReplay((n) => n + 1);
  };
  // 재생 막대로 옮기기: 지금 단계 안의 그 위치(장면, 장면 안 ms)부터 보여 준다. 멈춰 있었으면 그 자리에서 멈춘 채로
  const seekTo = (fraction: number) => {
    if (scene < 0) return;
    trackLandingDemo("seek", stepOf(scene) + 1);
    const { scene: target, ms } = sceneAt(sceneMs.current, stepOf(scene), fraction);
    setDone(false);
    setScene(target);
    setStartAt(ms);
    setReplay((n) => n + 1);
  };
  const barFraction = (clientX: number) => {
    const rect = barRef.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  };
  // 화면 창을 누르면 멈추고, 다시 누르면 이어 간다 (시작 전에 누르면 바로 시작)
  const togglePlay = () => {
    // 방문자가 시연을 조작했다 (분석 이벤트. 시연이 저절로 하는 일정 추가는 세지 않는다)
    trackLandingDemo(!playing ? "play" : userPaused ? "resume" : "pause", stepOf(scene) + 1);
    if (!playing) setPlaying(true);
    else setUserPaused((p) => !p);
  };
  const active = stepOf(scene);
  const current = STEPS[active];
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  // 단계 번호·이전·다음: 그 단계로 가고, 구간이 붙어 있으면 그 단계의 스크롤 위치로 옮긴다
  const goToStep = (index: number) => {
    const span = stepSpan(trackRef.current, tourRef.current);
    const i = span ? Math.min(STEPS.length - 1, Math.max(0, index)) : (index + STEPS.length) % STEPS.length;
    activeRef.current = i;
    goToScene(STEPS[i].scenes[0]);
    if (!span) return;
    targetStep.current = i;
    wheelLock.current = performance.now() + 800;
    window.scrollTo({ top: span.top + (span.travel * i) / (STEPS.length - 1), behavior: "smooth" });
  };
  const goToStepRef = useRef(goToStep);
  useEffect(() => {
    goToStepRef.current = goToStep;
  });
  // 단계의 시연이 끝나면 3초를 세고 다음 단계로 (구간이 붙어 있으면 그 단계 자리로 스크롤도 옮긴다).
  // 구간이 붙어 있을 때 4단계 다음은 없다(더 내리면 다음 구간). 좁은 화면은 4단계 다음 1단계로. 멈추거나 단계를 옮기면 센 것을 버린다
  const [countdown, setCountdown] = useState<number | null>(null);
  // 구간이 붙어 있을 때 4단계 시연이 다 끝났는지 (↓로 다음 구간을 이끈다)
  const outroRef = useRef<HTMLElement>(null);
  const lastScene = STEPS[STEPS.length - 1].scenes[STEPS[STEPS.length - 1].scenes.length - 1];
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    setFinished(arrived && done && scene === lastScene && !!stepSpan(trackRef.current, tourRef.current));
  }, [arrived, done, scene, lastScene]);
  useEffect(() => {
    if (!live || !done || scene < 0) return;
    const step = stepOf(scene);
    const scenes = STEPS[step].scenes as readonly number[];
    if (scene !== scenes[scenes.length - 1]) return;
    if (stepSpan(trackRef.current, tourRef.current) && step === STEPS.length - 1) return;
    let left = NEXT_STEP_SECONDS;
    setCountdown(left);
    const timer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        setCountdown(left);
        return;
      }
      clearInterval(timer);
      setCountdown(null);
      goToStepRef.current(step + 1);
    }, 1000);
    return () => {
      clearInterval(timer);
      setCountdown(null);
    };
  }, [live, done, scene]);

  // 스크롤로 단계 넘기기: 구간이 붙어 있는 동안 휠 한 번에 한 단계씩 그 위치로 딱 옮긴다(스냅).
  // 첫 단계에서 위로, 마지막 단계에서 아래로 굴리면 평소처럼 구간을 벗어난다. 스크롤 막대·키보드로 옮기면 위치에 맞는 단계를 보여 준다
  useEffect(() => {
    let clearTarget: ReturnType<typeof setTimeout> | undefined;
    const show = (i: number) => {
      if (!justArrived.current) setHeadIn("swap");
      activeRef.current = i;
      setDone(false);
      setUserPaused(false);
      setStartAt(0);
      setScene(STEPS[i].scenes[0] as LandingDemoScene);
      setReplay((n) => n + 1);
    };
    const arrive = (value: boolean) => {
      if (arrivedRef.current === value) return;
      arrivedRef.current = value;
      setArrived(value);
      if (value) {
        setArriveKey((n) => n + 1);
        setHeadIn("drop");
        // 도착과 같은 때에 단계가 정해져도 도착 방식(drop)으로 나타나게 한다
        justArrived.current = true;
        setTimeout(() => {
          justArrived.current = false;
        }, 0);
        // 새로 도착하면 멈춰 뒀던 것도 풀고 다시 재생한다
        setUserPaused(false);
      }
    };
    const setBefore = (value: boolean) => {
      if (beforeTourRef.current === value) return;
      beforeTourRef.current = value;
      setBeforeTour(value);
    };
    const onScroll = () => {
      const span = stepSpan(trackRef.current, tourRef.current);
      if (!span) {
        arrive(true);
        setBefore(window.scrollY <= 4);
        // 좁은 화면은 구간이 붙지 않아 끝 ↓를 쓰지 않는다
        setPastTour(true);
        return;
      }
      setBefore(window.scrollY < span.top - 4);
      setPastTour(window.scrollY > span.top + span.travel + 4);
      // 구간에 딱 붙으면 도착. 위(첫 화면 쪽)나 아래로 멀리 벗어나면 다음에 다시 도착하게 한다
      const y = window.scrollY;
      // 딱 붙기 직전에 멈춰도(부드러운 스크롤이 끊김 등) 도착으로 본다
      if (y >= span.top - window.innerHeight * 0.1 && y <= span.top + span.travel + 4) arrive(true);
      else if (y < span.top - window.innerHeight * 0.5 || y > span.top + span.travel + window.innerHeight) arrive(false);
      const progress = (window.scrollY - span.top) / span.travel;
      if (progress < -0.02 || progress > 1.02) return;
      const i = Math.round(Math.min(1, Math.max(0, progress)) * (STEPS.length - 1));
      if (targetStep.current !== null) {
        if (i === targetStep.current) targetStep.current = null;
        return;
      }
      if (i !== activeRef.current) show(i);
    };
    const onWheel = (event: WheelEvent) => {
      const span = stepSpan(trackRef.current, tourRef.current);
      if (!span || event.ctrlKey) return;
      const y = window.scrollY;
      const first = span.top;
      const last = span.top + span.travel;
      const down = event.deltaY > 0;
      const now = performance.now();
      // 첫 화면에서 내려오다 사용 흐름이 화면 반쯤 들어오면, 다음 휠에 구간으로 딱 붙는다(도착)
      if (down && y >= first - window.innerHeight * 0.5 && y < first - 2) {
        event.preventDefault();
        if (now < wheelLock.current) {
          wheelLock.current = Math.max(wheelLock.current, now + 160);
          return;
        }
        wheelLock.current = now + 900;
        window.scrollTo({ top: first, behavior: "smooth" });
        return;
      }
      if (y < first - 2 || y > last + 2) return;
      // 한 번 넘긴 뒤 이어지는 휠(트랙패드 관성)은 멈출 때까지 받지 않는다.
      // 4단계(또는 1단계)에 막 도착했을 때도 마찬가지라, 관성으로 구간이 풀려 화면이 밀리지 않는다
      if (now < wheelLock.current) {
        event.preventDefault();
        wheelLock.current = Math.max(wheelLock.current, now + 160);
        return;
      }
      // 끝 단계에서 새로 한 번 더 굴려야 구간을 벗어난다 (4단계에서 아래로 → 다음 구간, 1단계에서 위로 → 첫 화면)
      if (down ? y >= last - 2 : y <= first + 2) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) < 4) return;
      const i = Math.min(STEPS.length - 1, Math.max(0, activeRef.current + (down ? 1 : -1)));
      wheelLock.current = now + 800;
      targetStep.current = i;
      clearTimeout(clearTarget);
      clearTarget = setTimeout(() => (targetStep.current = null), 1400);
      show(i);
      window.scrollTo({ top: first + (span.travel * i) / (STEPS.length - 1), behavior: "smooth" });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(clearTarget);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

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
      <section ref={firstRef} className="landing-first">
        <span className="landing-first-light" aria-hidden />
        <Spotlight
          className="landing-first-spot"
          title={
            <h1 className="landing-big-title">
              한곳에서 빠르게
              <br />
              끝내는 일정 관리
            </h1>
          }
        />
        <div className="landing-first-preview" aria-hidden>
          <LandingDemo scene={-1} tab="inbox" />
          {/* 꾸밈: 화면 위에 올려 둔 맥 커서 (움직이지 않는다) */}
          <img src="/assets/landing/cursor.svg" alt="" className="landing-first-pointer" />
        </div>
        {/* 아래에 내용이 더 있다는 표시. 누르면 사용 흐름으로 내려간다 */}
        <button
          type="button"
          className="landing-scroll-cue"
          data-hidden={!beforeTour}
          aria-label="사용 방법 보기"
          onClick={() => trackRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          {/* 글은 고정, 화살표만 위아래로 움직인다 */}
          <span className="landing-scroll-cue-label typo-label-2-medium">사용법</span>
          <Icon name="mini-arrow-down" size={20} />
        </button>
      </section>

      {/* 사용 흐름: background/alternative 바탕 위에. 장점 세 가지(LandingScenes)는 다듬는 중이라 배포에서 뺐다 (2026-12-14) */}
      <div className="landing-middle">
        {/* 사용 흐름: 단계 수만큼 긴 길(track) 위에서 구간이 화면에 붙어 있고, 스크롤 한 번에 한 단계씩 넘어간다 */}
        <div ref={trackRef} className="landing-tour-track">
          <section ref={tourRef} className="landing-tour" aria-label="사용 방법" data-arrived={arrived}>
            <div className="landing-tour-grid">
              <div className="landing-tour-visual" data-shown={shown}>
                <div className="landing-tour-screen">
                  {/* 누르면 멈춤 / 이어 보기 */}
                  <div
                    ref={windowRef}
                    className="landing-window-wrap"
                    role="button"
                    tabIndex={0}
                    aria-label={userPaused ? "시연 이어 보기" : "시연 멈추기"}
                    aria-pressed={userPaused}
                    data-paused={userPaused}
                    onClick={togglePlay}
                    onKeyDown={(event) => {
                      // 시연 안의 입력창이 보내는 Enter가 올라와 멈추지 않게, 화면 창 자체에서 누른 키만 받는다
                      if (event.target !== event.currentTarget) return;
                      if (event.key !== " " && event.key !== "Enter") return;
                      event.preventDefault();
                      togglePlay();
                    }}
                  >
                    {/* 멈추면 재생 아이콘, 재생 중에 올리면 멈춤 아이콘 (Figma Icon Resource > Media & devices) */}
                    <span className="landing-play-toggle" aria-hidden>
                      <Icon name={userPaused ? "play-circle" : "pause-circle"} size={24} />
                    </span>
                    {/* 단계가 끝나면 오른쪽 아래에 다음 단계까지 남은 초 */}
                    {countdown !== null && (
                      <span className="landing-next-notice" role="status">
                        {countdown}초 뒤 다음 스텝이 재생됩니다
                      </span>
                    )}
                    <LandingDemo
                      scene={scene}
                      replay={replay}
                      onDone={onSceneDone}
                      hold={!(inView && playing)}
                      bleed
                      paused={userPaused}
                      startAt={startAt}
                      clockRef={clockRef}
                    />
                    {/* 재생 막대: 화면 창 안 바닥에 꽉 차게. 지금 단계 안에서의 위치. 누르거나 끌어서 옮긴다 (화면 창의 멈춤으로 올라가지 않게) */}
                    <div
                      ref={barRef}
                      className="landing-play"
                      data-paused={!live}
                      role="slider"
                      tabIndex={0}
                      aria-label={`${current.tab} 시연 위치`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={0}
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => {
                        event.currentTarget.setPointerCapture(event.pointerId);
                        dragging.current = true;
                        event.currentTarget.style.setProperty("--landing-play", barFraction(event.clientX).toFixed(4));
                      }}
                      onPointerMove={(event) => {
                        if (!dragging.current) return;
                        event.currentTarget.style.setProperty("--landing-play", barFraction(event.clientX).toFixed(4));
                      }}
                      onPointerUp={(event) => {
                        if (!dragging.current) return;
                        dragging.current = false;
                        seekTo(barFraction(event.clientX));
                      }}
                      onPointerCancel={() => (dragging.current = false)}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                        event.preventDefault();
                        const now = Number(barRef.current?.style.getPropertyValue("--landing-play") || 0);
                        seekTo(Math.min(1, Math.max(0, now + (event.key === "ArrowRight" ? 0.1 : -0.1))));
                      }}
                    />
                  </div>
                </div>
                {/* 이전·다음 단계. 넘길 단계가 없으면 Disable */}
                <div className="landing-tour-nav">
                  <IconButton
                    variant="secondary"
                    ariaLabel="이전 단계"
                    icon="arrows-left"
                    className="landing-tour-arrow"
                    disable={active === 0}
                    onClick={() => {
                      trackLandingDemo("prev_step", active);
                      goToStep(active - 1);
                    }}
                  />
                  <IconButton
                    variant="secondary"
                    ariaLabel="다음 단계"
                    icon="arrows-right"
                    className="landing-tour-arrow"
                    disable={active === STEPS.length - 1}
                    onClick={() => {
                      trackLandingDemo("next_step", active + 2);
                      goToStep(active + 1);
                    }}
                  />
                </div>
              </div>
              <div className="landing-tour-text">
                {/* 세로선: 도착할 때 한 번 내려오고 사라진다 (단계를 넘길 때는 다시 그리지 않는다) */}
                {arriveKey > 0 && <span key={arriveKey} className="landing-tour-line" aria-hidden />}
                {/* 도착 직후(화면 창이 아직 안 보일 때)는 세로선이 내려온 뒤에 나타난다 */}
                <div key={`${active}-${arriveKey}`} className="landing-tour-head" data-in={headIn} data-after-line={!shown}>
                  {/* 단계가 바뀌면 제목 두 줄과 문구가 차례로 흐릿함에서 또렷해지며 올라온다 */}
                  <h2 className="landing-tour-title">
                    <span className="landing-tour-swap" style={{ "--landing-swap": 0 } as CSSProperties}>
                      {current.title[0]}
                    </span>
                    <span className="landing-tour-swap" style={{ "--landing-swap": 1 } as CSSProperties}>
                      {current.title[1]}
                    </span>
                  </h2>
                  <p className="landing-tour-body landing-tour-swap" style={{ "--landing-swap": 2 } as CSSProperties}>
                    {current.body}
                  </p>
                </div>
                <ol className="landing-steps" aria-label="사용 단계">
                  {STEPS.map((s, index) => (
                    <li key={s.tab}>
                      <button
                        type="button"
                        className="landing-step"
                        aria-current={index === active ? "step" : undefined}
                        onClick={() => {
                          trackLandingDemo("select_step", index + 1);
                          goToStep(index);
                        }}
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
        </div>

        {/* 4단계 시연까지 다 보면 첫 화면처럼 아래에 ↓를 띄워 다음 구간으로 스크롤을 이끈다. 누르면 다음 구간으로 */}
        <button
          type="button"
          className="landing-scroll-cue"
          data-hidden={!finished || pastTour}
          aria-label="다음으로"
          tabIndex={finished && !pastTour ? 0 : -1}
          onClick={() => outroRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          <Icon name="mini-arrow-down" size={20} />
        </button>
      </div>

      {/* 마무리: 첫 화면과 같은 3D 그림 + 문구 + 시작하기. 뒤에 옅은 동심원이 천천히 퍼진다 */}
      <section ref={outroRef} className="landing-outro">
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
