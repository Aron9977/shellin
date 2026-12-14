import type { ReactNode } from "react";
import type { Task } from "@/data/sample";
import { daysBetween, timeRangeLabel } from "./schedule";
import { currentSettings } from "./settings-store";
import { dDayLabel } from "./tasks";

/**
 * 일정 행(인박스·투두리스트)의 보조 문구 (2026-12-14): 마감기한 · 시간 · 설명 순서.
 *   마감기한: 마감이 있으면 "D-2" / "D-day" / "D+1". 완료하지 않았고 마감이 임박 기준(설정 > 일정 > 마감 임박 기준, 기본 3일)
 *     안이거나 이미 지났으면 status/negative(빨간 글자). 완료한 일정은 색을 바꾸지 않는다
 *   시간: 시작·종료가 있으면 "09:00 - 10:00"
 *   설명: description을 주면 그것을 쓴다(인박스 검색의 파란 글자처럼 꾸민 내용). 안 주면 일정의 설명
 * 셋 다 없으면 undefined (행에 보조 문구 줄이 생기지 않는다)
 */
export function taskCaption(task: Task, today: string, description?: ReactNode): ReactNode {
  const parts: ReactNode[] = [];
  if (task.dueDate) {
    const urgent = task.status !== "completed" && daysBetween(today, task.dueDate) <= currentSettings().dueSoonDays;
    parts.push(
      <span key="due" className={urgent ? "text-status-negative" : undefined}>
        {dDayLabel(today, task.dueDate)}
      </span>,
    );
  }
  if (task.startTime && task.endTime) parts.push(timeRangeLabel(task.startTime, task.endTime));
  const text = description ?? task.description;
  if (text) parts.push(<span key="description">{text}</span>);
  if (parts.length === 0) return undefined;
  return parts.flatMap((part, i) => (i === 0 ? [part] : [" · ", part]));
}
