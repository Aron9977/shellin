"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ResourceCheckbox, type ResourceCheckboxSize } from "./ResourceCheckbox";

/**
 * Checkbox (Figma: Checkbox, 7:24980)
 * 선택 또는 동의 사항을 표시할 때 쓴다. Resource/Check box + Label
 * variant 속성: Size = Small | Medium, Variant = Unchecked | Checked, Tight = True | False, Bold = True | False, Disable = True | False
 * 컴포넌트 속성: Label(보이기) → label이 있으면 보인다, ┗ Label(문구) → label
 *
 *   간격: 모두 space/xs. Tight도 같다 (2026-12-08 사용자 요청, Figma 원본 Small·Tight space/6, Medium·Tight space/10)
 *   상자는 글자 첫 줄의 세로 가운데: 한 줄이면 글자와 가운데, 두 줄 이상이면 위(첫 줄)에 맞춘다 (2026-12-08 사용자 요청)
 *   Label 글자          Bold=False        Bold=True
 *     Small            Label 1/Regular   Label 1/Bold
 *     Medium (위아래 1) Label 1/Medium    Label 1/Bold
 *   Bold는 굵기만 바꾸고 크기는 같다 (2026-12-08 사용자 요청, Figma 원본 Medium·Bold는 Body 2/Bold)
 *   글자 색 label/normal, Disable이면 label/disable (Resource/Check box는 43%)
 *   글자를 눌러도 체크가 바뀐다. 글자는 저절로 줄바꿈하지 않고, 줄바꿈 문자(\n)가 있으면 두 줄 이상이 된다
 */
export type CheckboxSize = ResourceCheckboxSize;

type CheckboxProps = {
  size?: CheckboxSize;
  /** Figma Variant: Checked면 true */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  tight?: boolean;
  bold?: boolean;
  disable?: boolean;
  /** Figma ┗ Label. 없으면 글자 없이 상자만 (Label=False) */
  label?: ReactNode;
  /** 글자가 없을 때 스크린리더용 이름 */
  ariaLabel?: string;
  /** Checked 채움 색 (시맨틱 컬러 변수) */
  color?: string;
  className?: string;
};

const GAP = {
  small: { tight: "gap-xs", loose: "gap-xs" },
  medium: { tight: "gap-xs", loose: "gap-xs" },
} as const;

const LABEL_TYPO = {
  small: { regular: "typo-label-1-regular", bold: "typo-label-1-bold" },
  medium: { regular: "typo-label-1-medium", bold: "typo-label-1-bold" },
} as const;

export function Checkbox({
  size = "medium",
  checked = false,
  onCheckedChange,
  tight = false,
  bold = false,
  disable = false,
  label,
  ariaLabel,
  color,
  className,
}: CheckboxProps) {
  const labelId = useId();
  const toggle = () => !disable && onCheckedChange?.(!checked);
  const multiline = typeof label === "string" && label.includes("\n");
  return (
    <div className={cn("inline-flex", multiline ? "items-start" : "items-center", GAP[size][tight ? "tight" : "loose"], className)}>
      {/* 한 줄이면 상자와 글자를 세로 가운데, 두 줄 이상이면 상자를 첫 줄(위)에 맞춘다 */}
      {multiline ? (
        // 두 줄 이상: 첫 줄 높이(보이지 않는 글자 한 줄)의 가운데에 상자를 둔다. 상자는 높이 0 칸 안에서 위아래로 넘친다
        <span className={cn("flex items-center", LABEL_TYPO[size][bold ? "bold" : "regular"], size === "medium" && "py-1")}>
          <span aria-hidden>{"\u200b"}</span>
          <span className="flex h-0 items-center">
            <ResourceCheckbox
              size={size}
              state={checked ? "checked" : "unchecked"}
              tight={tight}
              disable={disable}
              color={color}
              label={typeof label === "string" ? label : ""}
              aria-labelledby={labelId}
              onClick={toggle}
            />
          </span>
        </span>
      ) : (
        <ResourceCheckbox
          size={size}
          state={checked ? "checked" : "unchecked"}
          tight={tight}
          disable={disable}
          color={color}
          label={typeof label === "string" ? label : (ariaLabel ?? "")}
          aria-labelledby={label ? labelId : undefined}
          onClick={toggle}
        />
      )}
      {label && (
        <span
          id={labelId}
          onClick={toggle}
          className={cn(
            "whitespace-pre",
            size === "medium" && "py-1",
            LABEL_TYPO[size][bold ? "bold" : "regular"],
            disable ? "text-label-disable" : "cursor-pointer text-label-normal",
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}
