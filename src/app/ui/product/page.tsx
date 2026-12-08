"use client";

import { useState, type ReactNode } from "react";
import { DayLabel } from "@/components/DayLabel";
import { InboxRow } from "@/components/InboxRow";
import { TaskInput } from "@/components/TaskInput";
import { TaskItem } from "@/components/TaskItem";
import { TimeCell } from "@/components/TimeCell";
import { TodayRow } from "@/components/TodayRow";
import type { TaskStatus } from "@/types/task";

/** 2단계 확인용: 제품 컴포넌트를 Figma와 대조하는 페이지 */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-sm">
      <h2 className="typo-label-2-medium text-label-alternative">{title}</h2>
      <div className="flex flex-wrap items-start gap-xl rounded-lg bg-background-normal p-xl">
        {children}
      </div>
    </section>
  );
}

const STATUSES: TaskStatus[] = ["not_started", "in_progress", "completed"];

export default function ProductUiPage() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [favorite, setFavorite] = useState(false);

  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-2xl p-2xl">
      <h1 className="typo-headline-medium text-label-strong">제품 컴포넌트</h1>

      <Section title="Task Item · Type=Today (Status, Interaction)">
        <div className="flex w-today flex-col">
          {STATUSES.map((status) => (
            <TodayRow key={status}>
              <TaskItem
                type="today"
                status={status}
                title="서비스 홈 화면 시안 정리"
                caption="09:30–11:00 · 홈 시안 2종 정리"
                color="var(--denotives-violet)"
              />
            </TodayRow>
          ))}
          <TodayRow>
            <TaskItem type="today" title="Interaction=Hover" interaction="hover" />
          </TodayRow>
          <TodayRow>
            <TaskItem type="today" title="Interaction=Focused" interaction="focused" />
          </TodayRow>
          <TodayRow>
            <TaskItem
              type="today"
              title="중요 표시 (눌러서 끄고 켜기)"
              favorite={favorite}
              onFavoriteChange={() => setFavorite(!favorite)}
            />
          </TodayRow>
        </div>
      </Section>

      <Section title="Today Row · Variant">
        <div className="flex w-today flex-col gap-xs">
          <TodayRow>
            <TaskItem type="today" title="Variant=Default" />
          </TodayRow>
          <TodayRow variant="empty" />
          <TodayRow variant="drop-target" />
        </div>
      </Section>

      <Section title="Inbox Row · Variant (Task Item Type=Inbox)">
        <div className="flex w-today flex-col gap-xs">
          <InboxRow>
            <TaskItem type="inbox" title="Variant=Default" />
          </InboxRow>
          <InboxRow variant="focused">
            <TaskItem type="inbox" title="Variant=Focused" />
          </InboxRow>
          <InboxRow variant="empty" />
          <InboxRow variant="drop-target" />
        </div>
      </Section>

      <Section title="Task Item · Type=Timeblock">
        {STATUSES.map((status) => (
          <div key={status} className="h-[calc(var(--layout-hour-height)*4)] w-[calc(var(--layout-hour-height)*2.4)]">
            <TaskItem
              type="timeblock"
              status={status}
              title="학회지 초안 작성하기"
              caption="5:30-8:00"
              favorite={status !== "not_started"}
            />
          </div>
        ))}
        <div className="h-[calc(var(--layout-hour-height)*4)] w-[calc(var(--layout-hour-height)*2.4)]">
          <TaskItem
            type="timeblock"
            interaction="focused"
            edge
            title="Focused + Edge"
            caption="5:30-8:00"
            color="var(--denotives-violet)"
          />
        </div>
      </Section>

      <Section title="Task Input · State">
        <div className="flex w-full flex-col gap-md">
          <TaskInput
            state="collapsed"
            value={text}
            onValueChange={setText}
            onSubmit={() => {
              if (text.trim()) setItems([text.trim(), ...items]);
              setText("");
            }}
          />
          <TaskInput
            state="expanded"
            value="DS 2차 기획안 제출/ 프론트팀 민성님"
            onValueChange={() => {}}
            onSubmit={() => {}}
          />
          {items.length > 0 && (
            <ul className="typo-label-2-regular text-label-alternative">
              {items.map((item, index) => (
                <li key={index}>Enter로 추가됨: {item}</li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section title="Time Cell · State (Weekend)">
        {(["default", "highlighted", "guide"] as const).map((state) => (
          <div key={state} className="flex w-today flex-col gap-2xs">
            <span className="typo-caption-1-tabular-regular text-label-assistive">{state}</span>
            <div className="flex">
              <TimeCell state={state} />
              <TimeCell state={state} weekend />
            </div>
          </div>
        ))}
      </Section>

      <Section title="Day Label · State (Today)">
        <DayLabel date="12" day="화" />
        <DayLabel date="12" day="화" today />
        <DayLabel date="12" day="화" state="active" />
        <DayLabel date="12" day="화" state="active" today />
      </Section>
    </main>
  );
}
