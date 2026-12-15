import type { Task } from "@/data/sample";
import { currentSettings } from "./settings-store";

/** "09:30" → 570 (분) */
export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** 시작~종료 길이(분). 종료가 자정을 넘기면(예: 20:00–01:00) 다음 날로 센다 */
export function durationMinutes(start: string, end: string): number {
  const s = toMinutes(start);
  let e = toMinutes(end);
  if (e <= s) e += 24 * 60;
  return e - s;
}

/**
 * 화면에 보이는 시각 (설정 > 화면 > 시간 표기 방식). 저장 값은 늘 "HH:MM" 24시간이다
 *   24시간: "14:30" / 12시간: "2:30 PM" (자정 12:00 AM, 정오 12:00 PM)
 */
export function formatTime(time: string): string {
  if (currentSettings().clock === "24") return time;
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
/** 시간표 왼쪽 시각 라벨 (정시만): 24시간 "14:00" / 12시간 "2 PM" (좁은 칸이라 분을 뺀다) */
export function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (currentSettings().clock === "24") return `${String(h).padStart(2, "0")}:00`;
  return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
}
/** "09:30–11:00" (시간 표기 방식을 따른다) */
export function timeRangeLabel(start: string, end: string): string {
  return `${formatTime(start)}–${formatTime(end)}`;
}

/** Today Row 보조 문구: "09:30–11:00 · 홈 시안 2종 정리" (PRD 5장: 시간 · 설명) */
export function todayCaption(task: Task): string | undefined {
  const time = task.startTime && task.endTime ? timeRangeLabel(task.startTime, task.endTime) : undefined;
  return [time, task.description].filter(Boolean).join(" · ") || undefined;
}

/** "2026-10-19"부터 7일 */
export function weekDates(weekStart: string): string[] {
  const start = new Date(`${weekStart}T00:00:00`);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d.toLocaleDateString("sv-SE"); // YYYY-MM-DD
  });
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-10-22" → { year: 2026, month: 10, date: 22, weekday: "목", weekend: false } */
export function dateParts(date: string) {
  const d = new Date(`${date}T00:00:00`);
  const day = d.getDay();
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    date: d.getDate(),
    weekday: WEEKDAYS[day],
    weekend: day === 0 || day === 6,
  };
}

/** 헤더 앞 연도: 오늘과 다른 해면 "2025년 ", 같은 해면 "" (투데이·타임블록 헤더) */
export function yearPrefix(date: string, today: string): string {
  const year = dateParts(date).year;
  return year === dateParts(today).year ? "" : `${year}년 `;
}

/** "2026-10-22"에 n일을 더한 날짜 */
export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
}

/** 그 날짜가 든 주의 월요일 (시간표·미니 캘린더는 월요일 시작) */
export function weekStartOf(date: string): string {
  const day = new Date(`${date}T00:00:00`).getDay();
  return addDays(date, -((day + 6) % 7));
}

/** 두 날짜 사이 일수 (to - from). 같은 날이면 0 */
export function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00`).getTime();
  const b = new Date(`${to}T00:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** "2026-10" 같은 달 문자열. 날짜에서 뽑거나 n달 옮긴다 */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** 미니 캘린더에 그릴 6주(42일): 그 달 1일이 든 주의 월요일부터 */
export function monthGrid(month: string): string[] {
  const start = weekStartOf(`${month}-01`);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** 570 → "09:30". 24시간을 넘으면 다음 날 시각으로 (1500 → "01:00") */
export function fromMinutes(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** 시간은 15분 단위 (PRD 4장) */
export const SLOT_MINUTES = 15;
/** 새 타임블록의 길이. 기본 1시간 (PRD 5장 드래그 규칙), 설정 > 화면 > 기본 일정 길이로 바꾼다 */
export function newBlockMinutes(): number {
  return currentSettings().blockMinutes;
}

/**
 * 시간표에 보이는 시간 범위 (설정 > 화면 > 타임블록 표시 시간 범위, 기본 "06-02")
 * Figma처럼 첫 라벨 위와 마지막 라벨 아래에 한 칸씩 더 둔다 (06-02 → 05:00~03:00, 22칸). 00시 시작이면 위 칸은 없다.
 *   start: 맨 위 칸의 시각(분), rows: 칸 수, labels: 라벨을 붙일 시(hour)들
 */
export function gridRange() {
  const [from, to] = currentSettings().timeRange.split("-").map(Number);
  const first = from;
  const last = to <= from ? to + 24 : to;
  const start = Math.max(0, first - 1) * 60;
  const end = (last + 1) * 60;
  const labels: number[] = [];
  for (let h = Math.max(1, start / 60 + 1); h < end / 60; h++) labels.push(h);
  return { start, rows: (end - start) / 60, labels };
}

/**
 * 타임블록 보기 (PRD 5장 "타임블록 보기", 2026-12-04). 설정 > 화면 > 기본 캘린더 뷰와 같은 값
 *   3day·5day: 투데이 날짜부터 3·5일 / week: 그 날짜가 든 주의 월요일부터 7일 / month: 그 달 (Month Grid)
 */
export type TimelineView = "3day" | "5day" | "week" | "month";
export const TIMELINE_VIEWS: [TimelineView, string][] = [
  ["3day", "3일"],
  ["5day", "5일"],
  ["week", "주"],
  ["month", "월"],
];

/** 그 달의 날 수 ("2026-10" → 31) */
export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

/** 보기가 보여 주는 일수 (월은 그 달의 날 수) */
export function viewDays(view: TimelineView, start: string): number {
  if (view === "month") return daysInMonth(monthOf(start));
  return view === "3day" ? 3 : view === "5day" ? 5 : 7;
}

/**
 * 그 날짜를 보여 줄 때 보기의 첫날.
 * 3일·5일은 그 날짜가 두 번째 칸에 오게 하루 전부터 (2026-12-15 요청, 이전에는 그 날짜부터)
 */
export function viewStart(view: TimelineView, date: string): string {
  if (view === "week") return weekStartOf(date);
  if (view === "month") return `${monthOf(date)}-01`;
  return addDays(date, -1);
}

/** 이전·다음: 보기 길이만큼(월은 한 달) 옮긴 첫날 */
export function shiftView(view: TimelineView, start: string, direction: 1 | -1): string {
  if (view === "month") return `${addMonths(monthOf(start), direction)}-01`;
  return addDays(start, direction * viewDays(view, start));
}

/** 첫날부터 n일 */
export function rangeDates(start: string, days: number): string[] {
  return Array.from({ length: days }, (_, i) => addDays(start, i));
}
