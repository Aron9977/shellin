"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { elementAnchor, pointAnchor, type PopoverAnchor } from "@/components/ui/Popover";
import { cn } from "@/lib/cn";

/**
 * 스토리 "All Variants"의 공용 격자 (2026-12-08).
 * 컴포넌트 스토리는 Default(Controls)와 All Variants 두 개만 둔다 (CLAUDE.md 작업 규칙).
 * All Variants는 모양이 바뀌는 prop 조합을 칸마다 `Variant=…, Size=…` 라벨과 함께 한 화면에 펼친다.
 *
 *   <VariantGrid columns={3}>
 *     <VariantCell label="Variant=Assistive, Size=Small">…</VariantCell>
 *   </VariantGrid>
 *
 * 조합이 많으면 VariantSection으로 묶는다 (예: Select의 Focus=False / Focus=True).
 */

/** 라벨 붙은 칸들의 격자. columns를 주면 한 줄에 그만큼, 아니면 한 열 */
export function VariantGrid({ columns = 1, children, className }: { columns?: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid items-start gap-xl", className)} style={{ gridTemplateColumns: `repeat(${columns}, max-content)` }}>
      {children}
    </div>
  );
}

/** 칸 하나: 위에 Figma 조합 라벨, 아래에 컴포넌트 */
export function VariantCell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-xs", className)}>
      <span className="typo-caption-1-regular text-label-alternative">{label}</span>
      {children}
    </div>
  );
}

/** 격자 여러 개를 제목으로 나눈다 */
export function VariantSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-md">
      <h3 className="typo-label-1-medium text-label-neutral">{title}</h3>
      {children}
    </section>
  );
}

/** 여러 VariantSection을 세로로 쌓는다 */
export function VariantSections({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3xl">{children}</div>;
}

/** 요소의 화면 영역을 Popover 기준(anchor)으로. 스크롤·창 크기가 바뀌면 다시 잰다 */
function useElementAnchor<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [anchor, setAnchor] = useState<PopoverAnchor | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setAnchor((prev) => {
        const next = elementAnchor(el);
        return prev && prev.left === next.left && prev.top === next.top && prev.right === next.right && prev.bottom === next.bottom
          ? prev
          : next;
      });
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);
  return [ref, anchor] as const;
}

/**
 * Popover 위에 뜨는 컴포넌트(Task Detail, Task Menu, Period Picker, Popover)의 칸.
 * Popover는 body에 fixed로 그려지므로, 칸 안의 자리(className으로 크기를 준다)를 기준으로 띄운다.
 */
export function AnchoredCell({
  label,
  className,
  children,
}: {
  label: string;
  /** 판이 놓일 자리의 크기 (토큰 클래스) */
  className?: string;
  children: (anchor: PopoverAnchor) => ReactNode;
}) {
  const [ref, rect] = useElementAnchor<HTMLDivElement>();
  // 칸의 왼쪽 위 점을 기준으로 (side·below 어느 쪽이든 판이 칸 안에서 시작한다)
  return (
    <VariantCell label={label}>
      <div ref={ref} className={className} />
      {rect && children(pointAnchor(rect.left, rect.top))}
    </VariantCell>
  );
}

/** Popover placement=Side·Below를 보여 줄 때: 칸 안의 기준 상자를 anchor로 */
export function AnchorBoxCell({
  label,
  className,
  children,
}: {
  label: string;
  /** 칸 전체 크기 (토큰 클래스) */
  className?: string;
  children: (anchor: PopoverAnchor) => ReactNode;
}) {
  const [ref, anchor] = useElementAnchor<HTMLDivElement>();
  return (
    <VariantCell label={label} className={className}>
      <div ref={ref} className="size-control-xl rounded-md bg-fill-normal" />
      {anchor && children(anchor)}
    </VariantCell>
  );
}

/** All Variants 스토리의 parameters: 컨트롤을 끈다 (격자는 조합이 고정) */
export const ALL_VARIANTS_PARAMETERS = { controls: { disable: true } } as const;

/**
 * 화면 위에 떠 있는 컴포넌트(Popover 위: Task Detail, Task Menu, Period Picker, Popover)의 Docs 설정.
 * 떠 있는 판은 화면 기준 위치(fixed)라, Docs 페이지에 그대로 그리면 글·다른 스토리와 겹치고 스크롤해도 따라오지 않는다.
 * → Docs에서는 스토리마다 따로 틀(iframe)에 넣는다. height = 그 틀의 높이(px, Storybook 설정값이라 토큰이 아니다)
 */
export const floatingDocs = (height: number) => ({ docs: { story: { inline: false, iframeHeight: height } } }) as const;
