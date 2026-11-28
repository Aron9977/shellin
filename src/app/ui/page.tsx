"use client";

import { useState, type ReactNode } from "react";
import { Checkbox, type CheckboxState } from "@/components/ui/Checkbox";
import { Divider } from "@/components/ui/Divider";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { ListCell } from "@/components/ui/ListCell";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SolidButton } from "@/components/ui/SolidButton";
import { TextButton } from "@/components/ui/TextButton";

/** 1단계 확인용: 공용 컴포넌트를 Figma와 나란히 대조하는 페이지 */

const NEXT_STATE: Record<CheckboxState, CheckboxState> = {
  unchecked: "in-progress",
  "in-progress": "checked",
  checked: "unchecked",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-sm">
      <h2 className="typo-label-2-medium text-label-alternative">{title}</h2>
      <div className="flex flex-wrap items-center gap-xl rounded-lg bg-background-normal p-xl">
        {children}
      </div>
    </section>
  );
}

export default function UiPage() {
  const [tab, setTab] = useState<"control" | "inbox">("inbox");
  const [rowState, setRowState] = useState<CheckboxState>("unchecked");

  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-2xl p-2xl">
      <h1 className="typo-headline-medium text-label-strong">공용 컴포넌트</h1>

      <Section title="Icon Button">
        <IconButton variant="secondary" label="이전" icon={<Icon name="chevron-left" />} />
        <IconButton variant="secondary" label="다음" icon={<Icon name="chevron-right" />} />
        <IconButton variant="secondary" disable label="다음" icon={<Icon name="chevron-right" />} />
        <IconButton variant="assistive" label="패널 접기" icon={<Icon name="sidebar" />} />
        <IconButton variant="assistive" label="중요" icon={<Icon name="star" />} />
        <IconButton variant="floated" label="다음" icon={<Icon name="chevron-right" />} />
      </Section>

      <Section title="Solid Button">
        <SolidButton>오늘</SolidButton>
        <SolidButton disable>오늘</SolidButton>
      </Section>

      <Section title="Text Button">
        <TextButton variant="primary">Text</TextButton>
        <TextButton variant="secondary">Text</TextButton>
        <TextButton
          variant="tertiary"
          trailingIcon={<Icon name="text-button-trailing" />}
        >
          업무
        </TextButton>
        <TextButton variant="assistive">Text</TextButton>
        <TextButton variant="underlined">Text</TextButton>
        <TextButton variant="tertiary" disable>
          Text
        </TextButton>
      </Section>

      <Section title="Check box (Small, Tight)">
        <Checkbox tight label="미완료" state="unchecked" />
        <Checkbox tight label="진행중" state="in-progress" />
        <Checkbox tight label="완료" state="checked" color="var(--denotives-violet)" />
        <Checkbox tight label="완료" state="checked" />
        <Checkbox tight disable label="미완료" state="unchecked" />
        <Checkbox size="medium" label="미완료" state="unchecked" />
        <Checkbox size="medium" label="완료" state="checked" />
      </Section>

      <Section title="List Cell">
        <div className="flex w-today flex-col">
          <ListCell
            label="팀 주간 디자인 리뷰 준비"
            leadingContent={<Checkbox tight label="상태 바꾸기" state="unchecked" />}
          />
          <ListCell
            label="서비스 홈 화면 시안 정리"
            caption="09:30–11:00 · 홈 시안 2종 정리"
            leadingContent={
              <Checkbox
                tight
                label="상태 바꾸기"
                state={rowState}
                color="var(--denotives-violet)"
                onClick={() => setRowState(NEXT_STATE[rowState])}
              />
            }
            labelClassName={
              rowState === "checked"
                ? "typo-label-1-regular text-label-alternative line-through"
                : undefined
            }
            trailingContent={
              <IconButton variant="assistive" label="중요" icon={<Icon name="star" />} />
            }
          />
          <ListCell
            label="클라이언트 피드백 반영"
            caption="11:15–12:30 · 수정 요청 3건 반영"
            labelClassName="typo-label-1-regular text-label-alternative line-through"
            leadingContent={
              <Checkbox
                tight
                label="상태 바꾸기"
                state="checked"
                color="var(--denotives-violet)"
              />
            }
          />
        </div>
      </Section>

      <Section title="Segmented Control (Solid, Small)">
        <SegmentedControl
          className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
          label="패널 전환"
          value={tab}
          onChange={setTab}
          options={[
            { value: "control", label: "컨트롤" },
            { value: "inbox", label: "인박스" },
          ]}
        />
      </Section>

      <Section title="Divider">
        <div className="flex w-today flex-col gap-md">
          <Divider />
          <div className="flex h-control-md gap-md">
            <Divider orientation="vertical" />
            <Divider orientation="vertical" />
          </div>
        </div>
      </Section>
    </main>
  );
}
