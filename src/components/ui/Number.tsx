import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Number (2026-12-09 결정, 처음 이름 Number Badge → 같은 날 Number로. Figma에 아직 없음 → 코드 먼저)
 * 이름이 JavaScript 내장 Number와 같다. 이 컴포넌트를 import한 파일에서는 숫자 변환에 Number(…) 대신 parseInt·parseFloat나 globalThis.Number를 쓴다
 * 누를 수 없는 개수 표시. GNB 컨트롤 탭의 현황 메뉴 숫자, 현황 목록 제목 옆 숫자, 카테고리 필터 숫자.
 * 이전에는 Number Button을 Selected=False, Disable=True로 꺼서 썼다. 모양은 그때와 같다:
 *   24×24(size-number-button), 글자 가운데, Label 1/Tabular - Regular, label/alternative
 * 버튼이 아니라서 칸·인터랙션 레이어가 없다. 날짜처럼 누르는 숫자는 Number Button.
 */
type NumberProps = {
  /** 보여 줄 숫자 */
  children: ReactNode;
  /** 놓는 자리의 바깥 여백만 (예: List Cell Trailing Content의 ml-lg) */
  className?: string;
};

export function Number({ children, className }: NumberProps) {
  return (
    <span
      className={cn(
        "inline-flex size-number-button shrink-0 items-center justify-center whitespace-nowrap",
        "typo-label-1-tabular-regular text-label-alternative",
        className,
      )}
    >
      {children}
    </span>
  );
}
