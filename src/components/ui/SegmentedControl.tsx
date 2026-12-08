"use client";

import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Segment, SegmentedContext, type SegmentSize } from "./Segment";

/**
 * Segmented Control (Figma: Segmented Control, 21:48484)
 * variant 속성: Variant = Outlined | Solid, Size = Large | Medium | Small
 * 홈 화면은 Solid/Small만 쓴다. 나머지 조합은 Figma 값을 읽은 뒤에 추가한다.
 *
 * Figma 구조 → 코드
 *   Segmented Control > Container > Segment 1, Segment 2 (… 6) = Segment 인스턴스 (Figma 이름 Resource/Button)
 *   → <SegmentedControl> 안에 <Segment>를 Segment 수만큼 넣는다. Label은 각 Segment에서 정한다.
 *   Figma의 Segment 3~6 표시 토글은 따로 없고, 넣은 Segment 수가 곧 Segment 수다.
 *
 *   <SegmentedControl ariaLabel="패널 전환" value={tab} onChange={setTab}>
 *     <Segment value="control" label="컨트롤" />
 *     <Segment value="inbox" label="인박스" />
 *   </SegmentedControl>
 *
 * 활성 Segment의 배경(Segment Active의 Background)은 하나로 그려
 * 탭을 바꾸면 옆으로 미끄러지게 한다 (--duration-segment, --ease-segment).
 */
export type SegmentedControlVariant = "solid";
export type SegmentedControlSize = SegmentSize;

type SegmentedControlProps<T extends string> = {
  variant?: SegmentedControlVariant;
  size?: SegmentedControlSize;
  value: T;
  onChange: (value: T) => void;
  /** 스크린리더용 그룹 이름 (화면에 보이지 않음, Figma 속성 아님). Segment의 글자는 각 Segment의 label */
  ariaLabel: string;
  /** Segment 1, 2 … = <Segment> */
  children: ReactNode;
  className?: string;
};

export function SegmentedControl<T extends string>({
  value,
  onChange,
  ariaLabel,
  size = "small",
  children,
  className,
}: SegmentedControlProps<T>) {
  const segments = Children.toArray(children).filter(
    (child): child is ReactElement<{ value: string }> => isValidElement(child) && child.type === Segment,
  );
  const activeIndex = Math.max(0, segments.findIndex((segment) => segment.props.value === value));

  return (
    <SegmentedContext.Provider value={{ value, onChange: (v) => onChange(v as T), size }}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        /*
          너비: 기본은 내용에 맞춰 줄어들고(inline-grid), className으로 고정 너비(w-…)를 주면 그 너비를 쓴다.
          활성 배경 너비가 (안쪽 너비 / Segment 수)라 Segment 너비가 모두 같아야 한다:
          auto-cols-fr + grid-flow-col로 Segment를 한 줄에 놓고, 가장 넓은 Segment에 맞춰 모두 같게 한다.
        */
        className={cn(
          "relative inline-grid h-control-sm auto-cols-fr grid-flow-col items-center rounded-segment bg-fill-normal p-3xs",
          className,
        )}
      >
        {/*
          활성 Segment 배경: 너비 = 안쪽 너비 / Segment 수, 위치 = 활성 순서 × 자기 너비.
          Segment들은 이보다 뒤에 있어 위에 그려진다.
        */}
        <span
          aria-hidden
          className="pointer-events-none absolute top-3xs left-3xs h-segment-item rounded-md bg-background-elevated shadow-segment-active transition-transform duration-[var(--duration-segment)] ease-[var(--ease-segment)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - var(--space-3xs) * 2) / ${segments.length || 1})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        >
          <span className="absolute inset-0 rounded-md bg-static-white opacity-[var(--opacity-16)] shadow-segment-highlight" />
        </span>
        {children}
      </div>
    </SegmentedContext.Provider>
  );
}
