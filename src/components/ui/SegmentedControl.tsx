"use client";

import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ResourceButton, SegmentedContext, type ResourceButtonSize } from "./ResourceButton";

/**
 * Segmented Control (Figma: Segmented Control, 21:48484)
 * variant 속성: Variant = Outlined | Solid, Size = Large | Medium | Small
 * 홈 화면은 Solid/Small만 쓴다. 나머지 조합은 Figma 값을 읽은 뒤에 추가한다.
 *
 * Figma 구조 → 코드
 *   Segmented Control > Container > Segment 1, Segment 2 (… 6) = Resource/Button 인스턴스
 *   → <SegmentedControl> 안에 <ResourceButton>을 Segment 수만큼 넣는다. Label은 각 Segment에서 정한다.
 *   Figma의 Segment 3~6 표시 토글은 따로 없고, 넣은 Resource/Button 수가 곧 Segment 수다.
 *
 *   <SegmentedControl ariaLabel="패널 전환" value={tab} onChange={setTab}>
 *     <ResourceButton value="control" label="컨트롤" />
 *     <ResourceButton value="inbox" label="인박스" />
 *   </SegmentedControl>
 *
 * 활성 Segment의 배경(Resource/Button Active의 Background)은 하나로 그려
 * 탭을 바꾸면 옆으로 미끄러지게 한다 (--duration-segment, --ease-segment).
 */
export type SegmentedControlVariant = "solid";
export type SegmentedControlSize = ResourceButtonSize;

type SegmentedControlProps<T extends string> = {
  variant?: SegmentedControlVariant;
  size?: SegmentedControlSize;
  value: T;
  onChange: (value: T) => void;
  /** 스크린리더용 그룹 이름 (화면에 보이지 않음, Figma 속성 아님). Segment의 글자는 각 ResourceButton의 label */
  ariaLabel: string;
  /** Segment 1, 2 … = <ResourceButton> */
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
    (child): child is ReactElement<{ value: string }> => isValidElement(child) && child.type === ResourceButton,
  );
  const activeIndex = Math.max(0, segments.findIndex((segment) => segment.props.value === value));

  return (
    <SegmentedContext.Provider value={{ value, onChange: (v) => onChange(v as T), size }}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "relative flex h-control-sm items-center rounded-segment bg-fill-normal p-3xs",
          className,
        )}
      >
        {/*
          활성 Segment 배경: 너비 = 안쪽 너비 / Segment 수, 위치 = 활성 순서 × 자기 너비.
          Segment(Resource/Button)들은 이보다 뒤에 있어 위에 그려진다.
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
