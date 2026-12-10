"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ListCell } from "./ListCell";

/**
 * Resource/Content (Figma: Resource/Content, 362:82263)
 * Menu 목록의 항목 하나. 안은 List Cell 인스턴스라 코드의 ListCell을 그대로 쓴다.
 * variant 속성 → props
 *   Variant = Normal → variant (Radio·Checkbox는 Figma에서 아직 빈 시안(10% 투명, 컨트롤 없음)이라 만들지 않았다)
 *   Vertical Padding = 12px | 8px → verticalPadding, Active → active, Caption → caption(주면 보임), Disable → disable
 *   Leading Content → leadingContent (2026-12-10, List Cell의 Leading Content 그대로): 제목 왼쪽 슬롯. 카테고리 색(Color Swatch), 상태(Status Toggle) 등
 *   Fill Width → fillWidth (2026-12-09, List Cell의 Fill Width 그대로): True면 놓인 곳의 너비를 꽉 채우고 좌우 여백 space/sm을 스스로 갖는다.
 *     인터랙션 레이어도 space/sm 안쪽. False(기본)는 좌우 여백을 놓인 곳(Menu)이 주고 인터랙션만 space/xs 바깥으로 나간다
 * Figma 레이어
 *   List Cell Container: 위아래 space/xs(8px) 또는 space/sm(12px), 좌우 0
 *   Interaction: 셀 좌우로 space/xs 바깥까지, 위아래는 셀 전체, 라운드 radius/md, Interaction/Light(× 0.75)
 *   Label: Label 1/Medium, label/normal. Active=True면 primary/normal + 오른쪽 체크(Icon/Normal/Check 24, 왼쪽 space/xs)
 *   Caption: Caption 1/Tabular - Regular, label/alternative, 아래 space/2xs
 *   Disable=True: Container 43%, Label label/alternative
 * Active·Disable 모양은 List Cell의 Selected·Disable을 그대로 쓴다 (여기서 다시 그리지 않는다).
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
  /** List Cell의 Fill Width: True면 좌우 space/sm을 스스로 갖고 너비를 꽉 채운다 */
  fillWidth?: boolean;
  label: ReactNode;
  caption?: ReactNode;
  /** List Cell의 Leading Content: 제목 왼쪽 슬롯 (Color Swatch, Status Toggle 등) */
  leadingContent?: ReactNode;
  /** 키보드로 고른 항목 (Interaction=Focused 레이어, opacity/8 × 0.75) */
  focus?: boolean;
  /** 지우기 같은 위험한 동작: 제목이 status/negative (Figma에 아직 없음 → 코드 먼저, Alert·Text Button의 Negative와 같은 뜻) */
  negative?: boolean;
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
  fillWidth = false,
  label,
  caption,
  leadingContent,
  focus = false,
  negative = false,
  className,
  ...rest
}: ResourceContentProps) {
  void _variant;
  return (
    <div
      aria-disabled={disable || undefined}
      aria-selected={active}
      className={cn(
        "flex flex-col",
        // Fill Width=True면 위아래·좌우 여백을 List Cell이 갖는다 (Vertical Padding·Fill Width 그대로)
        !fillWidth && "-mx-xs",
        !fillWidth && PADDING_CLASS[verticalPadding],
        disable && "cursor-not-allowed",
        className,
      )}
      {...rest}
    >
      <ListCell
        label={negative ? <span className="text-status-negative">{label}</span> : label}
        caption={caption}
        leadingContent={leadingContent}
        // Leading Content가 있고 한 줄이면 가운데에 맞춘다 (12px Color Swatch가 글자 줄 가운데에 오게). 그 밖에는 List Cell 기본 그대로
        verticalAlign={leadingContent && !caption ? "center" : undefined}
        interactive={!disable}
        data-interaction={focus && !disable ? "focused" : undefined}
        className={disable ? "cursor-not-allowed" : "cursor-pointer"}
        // Active=True는 List Cell의 Selected(제목 primary/normal + 오른쪽 체크), Disable은 List Cell의 Disable 그대로다
        selected={active}
        disable={disable}
        fillWidth={fillWidth}
        verticalPadding={fillWidth ? verticalPadding : "4px"}
      />
    </div>
  );
}
