import type { Task } from "@/data/sample";

/**
 * 일정 만들기·바꾸기 (PRD 4장, 5장)
 * 인박스·투데이·타임블록은 같은 tasks 목록을 값(date, start_time, end_time)으로 나눠 보여 준다.
 */

/** 새 일정의 내용. isStarred는 Task Input의 별을 켜고 적었을 때 true */
export type TaskDraft = Pick<Task, "title" | "description"> & { isStarred?: boolean };

/**
 * Task Input 문구 → 제목과 설명 (PRD 5장)
 * "제목/설명" 형식이면 첫 "/"를 기준으로 나눈다. 앞뒤 공백은 지운다.
 * 제목이 비면(빈 입력, "/설명"처럼 "/"로 시작) 일정을 만들지 않고 null을 돌려준다. 제목은 필수다(PRD 4장).
 */
export function parseTaskInput(text: string): TaskDraft | null {
  const slash = text.indexOf("/");
  const title = (slash < 0 ? text : text.slice(0, slash)).trim();
  const description = slash < 0 ? "" : text.slice(slash + 1).trim();
  if (!title) return null;
  return description ? { title, description } : { title };
}

/** 인박스에 넣을 새 일정. date가 없어 인박스에 보인다 */
export function createInboxTask(draft: TaskDraft): Task {
  return {
    id: crypto.randomUUID(),
    status: "not_started",
    isStarred: false,
    ...draft,
  };
}
