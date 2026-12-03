import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Resource/Action Area (Figma: Resource/Action Area, 362:80801)
 * Menu 아래 버튼 줄. Leading Content(Text Button), Trailing Content(Solid Button)를 넣는다.
 * variant 속성 → props: Variant = Default → variant, Leading Content·Trailing Content → leadingContent·trailingContent(주면 보임)
 * Figma 레이어: background/elevated, 위 테두리 line/alternative 1px, 안쪽 space/sm, 간격 space/xl
 *   Leading Content: 남는 너비를 채우고 왼쪽 space/xs 안쪽 / Trailing Content: 남는 너비를 채운다
 */
export type ResourceActionAreaVariant = "default";

type ResourceActionAreaProps = {
  variant?: ResourceActionAreaVariant;
  leadingContent?: ReactNode;
  trailingContent?: ReactNode;
  className?: string;
};

export function ResourceActionArea({ variant: _variant, leadingContent, trailingContent, className }: ResourceActionAreaProps) {
  void _variant;
  return (
    <div
      className={cn(
        "flex w-full items-center gap-xl border-t border-line-alternative bg-background-elevated p-sm",
        className,
      )}
    >
      {leadingContent && <div className="flex min-w-0 flex-1 items-center pl-xs">{leadingContent}</div>}
      {trailingContent && <div className="flex min-w-0 flex-1 items-center">{trailingContent}</div>}
    </div>
  );
}
