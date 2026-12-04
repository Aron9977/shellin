import type { TaskStatus } from "@/types/task";

/**
 * 2단계(정적 화면)용 가짜 데이터. Figma Home 프레임과 "Shellin 일정 더미데이터" 변수 컬렉션에서 옮겼다.
 * 4단계에서 Supabase 데이터로 바꾼다. 필드는 PRD 4장 tasks·categories와 같은 뜻이다.
 */

export type Category = {
  id: string;
  name: string;
  /** 시맨틱 컬러 토큰 이름 (PRD: categories.color) */
  color: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  status: TaskStatus;
  isStarred: boolean;
  /** "2026-10-22". 없으면 인박스 */
  date?: string;
  /** "09:30" (15분 단위) */
  startTime?: string;
  endTime?: string;
  /** 마감기한 "2026-10-24" (PRD: due_date). D-day와 "마감기한 임박" 개수에 쓴다 */
  dueDate?: string;
  /** 메모 (PRD: memo, 2026-12-04). Task Detail에서만 보이는 긴 글 */
  memo?: string;
};

export const CATEGORIES: Category[] = [
  { id: "work", name: "업무", color: "denotives-violet" },
  { id: "study", name: "학업", color: "status-negative" },
  { id: "personal", name: "개인", color: "denotives-skyblue" },
  { id: "routine", name: "루틴", color: "denotives-yellow" },
];

/** Figma Home이 보여주는 날짜 */
export const TODAY = "2026-10-22";
/** Figma Home 시간표의 주 (월요일 시작) */
export const WEEK_START = "2026-10-19";
/** Figma Home의 현재 시각 선 */
export const SAMPLE_NOW = "17:36";

let seq = 0;
const task = (t: Omit<Task, "id" | "status" | "isStarred"> & Partial<Pick<Task, "status" | "isStarred">>): Task => ({
  id: `t${++seq}`,
  status: "not_started",
  isStarred: false,
  ...t,
});

const INBOX_TITLES: Array<[string, string?, boolean?]> = [
  ["DS 2차 기획안 제출", "프론트팀 민성님"],
  ["케이크 예약"],
  ["주간 회의 자료 준비"],
  ["디자인 시스템 컴포넌트 정리"],
  ["거래소 API 연결 플로우 검토"],
  ["포트폴리오 화면 UI 수정"],
  ["사용자 인터뷰 질문지 작성"],
  ["경쟁 서비스 UX 리서치"],
  ["랜딩 페이지 카피 수정", undefined, true],
  ["개발팀 피드백 반영하기"],
  ["프로젝트 일정 업데이트"],
  ["디자인 QA 체크리스트 작성"],
  ["신규 기능 요구사항 정리"],
  ["대시보드 레이아웃 개선", undefined, true],
  ["레퍼런스 이미지 수집"],
  ["이메일 답변 보내기"],
  ["오늘의 우선순위 정리"],
  ["운동 예약하기"],
  ["점심 약속 잡기", undefined, true],
  ["엄마 한식집", undefined, true],
  ["장보기 목록 작성"],
  ["영어 회화 30분 연습"],
  ["책 읽기 20페이지"],
  ["병원 예약 확인"],
];

/** 인박스: date 없음. 새로 추가한 일정이 맨 위 (PRD 5장) */
const inbox = INBOX_TITLES.map(([title, description, isStarred]) => task({ title, description, isStarred }));

/** 투데이(10/22): Figma Today Panel의 행 순서·상태 그대로 */
const today: Task[] = [
  task({ title: "팀 주간 디자인 리뷰 준비", categoryId: "work", date: TODAY }),
  task({ title: "서비스 홈 화면 시안 정리", description: "홈 시안 2종 정리", categoryId: "work", date: TODAY, startTime: "09:30", endTime: "11:00", isStarred: true }),
  task({ title: "클라이언트 피드백 반영", description: "수정 요청 3건 반영", categoryId: "work", date: TODAY, startTime: "11:15", endTime: "12:30", status: "completed" }),
  task({ title: "사용자 인터뷰 질문지 작성", description: "핵심 질문 8개 작성", categoryId: "study", date: TODAY, startTime: "13:15", endTime: "14:00", status: "in_progress" }),
  task({ title: "인터랙션 과제 발표 준비", description: "발표 자료와 시연 준비", categoryId: "study", date: TODAY, startTime: "15:15", endTime: "16:30", dueDate: "2026-10-24" }),
  task({ title: "전공 수업 읽기 자료 정리", categoryId: "study", date: TODAY, status: "completed" }),
  task({ title: "이번 달 지출 내역 정리", categoryId: "personal", date: TODAY }),
  task({ title: "포트폴리오 소개글 다듬기", description: "빠르게 끝내기", categoryId: "personal", date: TODAY, isStarred: true }),
  task({ title: "잠들기 전 독서 삼십 분", description: "읽던 책 이어 읽기", categoryId: "routine", date: TODAY, startTime: "22:00", endTime: "22:30" }),
  task({ title: "오늘 배운 내용 짧게 기록", categoryId: "routine", date: TODAY }),
  task({ title: "아침 산책하며 생각 정리", description: "동네 한 바퀴 걷기", categoryId: "routine", date: TODAY, startTime: "07:30", endTime: "08:00", status: "completed" }),
  // 투데이 패널이 넘쳐 스크롤되는 모습(Figma Today Panel Scroll=True)을 보기 위한 일정
  task({ title: "디자인 시스템 토큰 점검", description: "컬러·간격 변수 정리", categoryId: "work", date: TODAY }),
  task({ title: "기획안 피드백 메일 회신", categoryId: "work", date: TODAY, status: "in_progress" }),
  task({ title: "주간 회고 문서 작성", description: "잘한 점·아쉬운 점 3개씩", categoryId: "work", date: TODAY }),
  task({ title: "스터디 발제 자료 읽기", description: "2장까지", categoryId: "study", date: TODAY }),
  task({ title: "영어 단어 30개 외우기", categoryId: "study", date: TODAY, status: "completed" }),
  task({ title: "세탁소 옷 찾기", categoryId: "personal", date: TODAY }),
  task({ title: "부모님께 안부 전화", description: "저녁 먹고", categoryId: "personal", date: TODAY, isStarred: true }),
  task({ title: "택배 반품 접수", categoryId: "personal", date: TODAY }),
  task({ title: "스트레칭 15분", categoryId: "routine", date: TODAY }),
  task({ title: "물 2리터 마시기", categoryId: "routine", date: TODAY, status: "in_progress" }),
];

/** 같은 주의 다른 날 타임블록: Figma Time Table 블록의 위치(열·시작·길이)를 그대로 옮겼다 */
const d = (day: number) => `2026-10-${String(day).padStart(2, "0")}`;
const week: Task[] = [
  task({ title: "홈화면 개발 세션", categoryId: "work", date: d(23), startTime: "16:00", endTime: "18:00" }),
  task({ title: "시안 작업", categoryId: "work", date: d(21), startTime: "15:00", endTime: "16:30", status: "completed" }),
  task({ title: "시안 작업", categoryId: "work", date: d(20), startTime: "15:00", endTime: "16:30", status: "completed" }),
  task({ title: "😎희수랑 점심", categoryId: "personal", date: d(21), startTime: "12:00", endTime: "14:00", status: "completed" }),
  task({ title: "😎희수랑 점심", categoryId: "personal", date: d(25), startTime: "12:00", endTime: "16:00" }),
  task({ title: "서순라길 애들 모임", categoryId: "personal", date: d(24), startTime: "20:00", endTime: "01:00" }),
  task({ title: "😎희수랑 점심", categoryId: "personal", date: d(19), startTime: "12:00", endTime: "14:00", status: "completed" }),
  task({ title: "Shellin 정기회의", categoryId: "study", date: d(20), startTime: "21:00", endTime: "00:00", status: "completed" }),
  task({ title: "인터뷰 최종 테스트", categoryId: "study", date: d(23), startTime: "09:30", endTime: "12:30", dueDate: d(23) }),
  task({ title: "아침 산책하며 생각 정리", categoryId: "routine", date: d(19), startTime: "07:30", endTime: "08:00", status: "completed" }),
  task({ title: "아침 산책하며 생각 정리", categoryId: "routine", date: d(20), startTime: "07:30", endTime: "08:00" }),
  task({ title: "아침 산책하며 생각 정리", categoryId: "routine", date: d(21), startTime: "07:30", endTime: "08:00", status: "completed" }),
  task({ title: "아침 산책하며 생각 정리", categoryId: "routine", date: d(23), startTime: "07:30", endTime: "08:00" }),
  task({ title: "헬스", categoryId: "routine", date: d(21), startTime: "19:00", endTime: "20:00" }),
  task({ title: "헬스", categoryId: "routine", date: d(23), startTime: "19:00", endTime: "20:00" }),
  task({ title: "헬스", categoryId: "routine", date: d(19), startTime: "19:00", endTime: "20:00", status: "completed" }),
];

export const SAMPLE_TASKS: Task[] = [...inbox, ...today, ...week];
