"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { ListCell } from "./ListCell";

/**
 * Resource/Content (Figma: Resource/Content, 362:82263)
 * Menu 목록의 항목 하나. 안은 List Cell 인스턴스라 코드의 ListCell을 그대로 쓴다.
 * variant 속성 → props
 *   Variant = Normal → variant (Radio·Checkbox는 Figma에서 아직 빈 시안(10% 투명, 컨트롤 없음)이라 만들지 않았다)
 *   Vertical Padding = 12px | 8px → verticalPadding, Active → active, Caption → caption(주면 보임), Disable → disable
 * Figma 레이어
 *   List Cell Container: 위아래 space/xs(8px) 또는 space/sm(12px), 좌우 0
 *   Interaction: 셀 좌우로 space/xs 바깥까지, 위아래는 셀 전체, 라운드 radius/md, Interaction/Light(× 0.75)
 *   Label: Label 1/Medium, label/normal. Active=True면 primary/normal + 오른쪽 체크(Icon/Normal/Check 24, 왼쪽 space/xs)
 *   Caption: Caption 1/Tabular - Regular, label/alternative, 아래 space/2xs
 *   Disable=True: Container 43%, Label label/alternative
 * ListCell은 좌우 space/xs·위아래 space/2xs를 갖고 있다 → 바깥을 -space/xs 당기고,
 *   위아래 부족분은 바깥 padding으로 채우며 인터랙션 레이어를 --interaction-inset으로 그만큼 늘린다.
 */
export type ResourceContentVariant = "normal";
export type ResourceContentVerticalPadding = "12px" | "8px";

type ResourceContentProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  variant?: ResourceContentVariant;
  verticalPadding?: ResourceContentVerticalPadding;
  active?: boolean;
  disable?: boolean;
  label: ReactNode;
  caption?: ReactNode;
  /** 키보드로 고른 항목 (Interaction=Focused 레이어, opacity/8 × 0.75) */
  focused?: boolean;
};

const PADDING_CLASS: Record<ResourceContentVerticalPadding, string> = {
  // 8px = ListCell py-2xs(4) + 바깥 2xs(4) / 12px = 4 + xs(8)
  "8px": "py-2xs [--interaction-inset:calc(-1*var(--space-2xs))_0]",
  "12px": "py-xs [--interaction-inset:calc(-1*var(--space-xs))_0]",
};

export function ResourceContent({
  variant: _variant,
  verticalPadding = "8px",
  active = false,
  disable = false,
  label,
  caption,
  focused = false,
  className,
  ...rest
}: ResourceContentProps) {
  void _variant;
  return (
    <div
      aria-disabled={disable || undefined}
      aria-selected={active}
      className={cn("-mx-xs flex flex-col", PADDING_CLASS[verticalPadding], disable && "cursor-not-allowed", className)}
      {...rest}
    >
      <ListCell
        label={label}
        caption={caption}
        interactive={!disable}
        data-interaction={focused && !disable ? "focused" : undefined}
        className={cn("cursor-pointer", disable && "cursor-not-allowed opacity-[var(--opacity-43)]")}
        labelClassName={cn(
          "typo-label-1-medium",
          disable ? "text-label-alternative" : active ? "text-primary-normal" : "text-label-normal",
        )}
        trailingContent={
          active ? (
            <span className="flex flex-col items-end pl-xs text-primary-normal">
              <Icon name="check" size={24} />
            </span>
          ) : undefined
        }
      />
    </div>
  );
}
