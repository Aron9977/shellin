import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Resource/Action Area (Figma: Resource/Action Area, 362:80801). Menu의 리소스: Menu 아래 버튼 줄.
 * Task Detail·Date Picker도 판 아래 버튼 줄로 같은 것을 쓴다.
 * variant 속성 → props: Variant = Default → variant, Leading Content·Trailing Content → leadingContent·trailingContent
 * 슬롯 두 개 (2026-12-10): Leading Content는 줄의 왼쪽 끝, Trailing Content는 오른쪽 끝에 놓인다.
 *   둘 다 슬롯이라 무엇이든 넣는다(Figma 기본은 Text Button · Solid Button). 주면 보이고 안 주면 없다(각각 켜고 끈다).
 *   슬롯은 넣은 내용만큼만 차지하고, 둘 사이 간격은 남는 너비로 알아서 벌어진다(최소 space/xl).
 *   하나만 넣어도 자기 끝에 놓인다: Leading만 → 왼쪽, Trailing만 → 오른쪽
 * Figma 레이어: background/elevated, 위 테두리 line/alternative 1px, 안쪽 space/sm
 *   Leading Content: 왼쪽 space/xs 안쪽 (글자만 있는 Text Button이 목록 글자와 같은 선에 온다)
 */
export type ResourceActionAreaVariant = "default";

type ResourceActionAreaProps = {
  variant?: ResourceActionAreaVariant;
  /** 왼쪽 끝 슬롯 (Figma 기본: Text Button) */
  leadingContent?: ReactNode;
  /** 오른쪽 끝 슬롯 (Figma 기본: Solid Button) */
  trailingContent?: ReactNode;
  className?: string;
};

export function ResourceActionArea({ variant: _variant, leadingContent, trailingContent, className }: ResourceActionAreaProps) {
  void _variant;
  return (
    <div
      className={cn(
        "flex w-full items-center justify-between gap-xl border-t border-line-alternative bg-background-elevated p-sm",
        className,
      )}
    >
      {leadingContent && <div className="flex min-w-0 items-center pl-xs">{leadingContent}</div>}
      {/* ml-auto: Leading이 없어도 오른쪽 끝 */}
      {trailingContent && <div className="ml-auto flex min-w-0 items-center">{trailingContent}</div>}
    </div>
  );
}
