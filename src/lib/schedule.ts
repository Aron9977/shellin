import type { Task } from "@/data/sample";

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

/** Today Row 보조 문구: "09:30–11:00 · 홈 시안 2종 정리" (PRD 5장: 시간 · 설명) */
export function todayCaption(task: Task): string | undefined {
  const time = task.startTime && task.endTime ? `${task.startTime}–${task.endTime}` : undefined;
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

/** "2026-10-22" → { month: 10, date: 22, weekday: "목", weekend: false } */
export function dateParts(date: string) {
  const d = new Date(`${date}T00:00:00`);
  const day = d.getDay();
  return { month: d.getMonth() + 1, date: d.getDate(), weekday: WEEKDAYS[day], weekend: day === 0 || day === 6 };
}
