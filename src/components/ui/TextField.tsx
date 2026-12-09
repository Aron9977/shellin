"use client";

import { useLayoutEffect, useRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./Icon";

/**
 * TextField (Figma: TextField, 21:43878)
 * variant 속성: Variant = Truncate | Wrap | Underline, Error, Disable, Input, Active, Size = 40px | 32px
 * 쓰는 조합만 만든다: Variant=Truncate, Size=32px(Home 검색) · 40px(설정 > 계정 Display name), Error, Disable=False
 *   Variant=Wrap (2026-12-04): Size=40px 모양 그대로 여러 줄 입력(textarea). Task Detail 메모. rows로 줄 수
 *   Variant=Underline, Size=32px, Active=True (Figma 21:47547, 2026-12-04): 배경·테두리 없이 아래 밑줄만.
 *     Wrapper 위 space/3xs·아래 space/2xs·왼쪽 space/xs·오른쪽 space/3xs, 간격 space/2xs
 *     Text: Label 1/Medium label/normal, 위아래 space/1, 커서 label/alternative
 *     Outlined: 아래 2px(space/3xs) label/normal, 끝 둥글게
 *     줄바꿈한다(Wrap): 글이 길면 아래로 늘고 세 줄(maxLines)을 넘으면 그 안에서 스크롤. 투두리스트·인박스 더블클릭 제목/설명 고치기
 *   Input(값 있음), Active(포커스)는 실제 입력 상태가 정한다.
 * Size=40px (Figma Setting/Name 382:93150 안의 TextField):
 *   안쪽 위아래 space/xs·좌우 space/sm, 간격 space/xs, 글자 Body 2/Regular, 배경 fill/alternative
 *   테두리(안쪽 1px): 기본 line/neutral, Active(포커스) label/alternative
 *   Error=True: 배경 status/negative 5%(opacity/5), 테두리·커서 status/negative
 *   Trailing Content 1: 오른쪽 Text Button(Assistive) 등 → trailingContent
 *   라운드 radius/md, 안쪽 space/2xs(위아래)·space/xs(왼쪽)·space/sm(오른쪽), 간격 space/xs
 *   앞 아이콘 16 label/alternative, 글자 Label 1/Regular, 안내 문구 label/assistive
 * Figma 레이어 → 코드 (아래에서 위 순서)
 *   Wrapper > Background (Active일 때만 보이는 배경 + 테두리)
 *     Background: Active=True면 fill/alternative, 레이어 74%. Active=False면 없음
 *     Outlined(안쪽 1px): Active=False면 line/neutral, Active=True면 line/strong
 *       Active=True이고 Input=False(비어 있음)면 Background 프레임 전체가 74% → 테두리도 74%
 *   (Figma 칠의 5%·16%·52%는 색 변수 자체의 알파라 따로 곱하지 않는다)
 *   Leading Contents(아이콘), Text(입력) → 위에 relative로
 *   Interaction: Figma TextField에는 없다. 다른 공용 컴포넌트처럼 label/normal 레이어를 맨 위에 깔아 hover·pressed만 보인다
 *   Active = 입력에 포커스(focus-within), Input = 값이 있음(placeholder가 안 보임)
 * outlined (코드 전용, 2026-12-09): False면 Variant=Truncate, Size=32px에서 Background·Outlined·Interaction 레이어를 그리지 않는다
 *   (아이콘과 글자만 남는다. 안쪽 여백은 그대로). Menu의 Search Tab: 검색칸이 메뉴 판에 바로 놓인다
 */
export type TextFieldVariant = "truncate" | "wrap" | "underline";
export type TextFieldSize = "32px" | "40px";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  variant?: TextFieldVariant;
  size?: TextFieldSize;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다. 색은 label/alternative를 상속 */
  leadingIcon?: IconName;
  /** 스크린리더용 이름. placeholder만으로는 부족할 때 */
  ariaLabel?: string;
  /** Figma "Error" — 테두리·배경·커서를 status/negative로 (Size=40px) */
  error?: boolean;
  /** Figma "Trailing Content 1" — 입력 오른쪽 내용 (예: Text Button) */
  trailingContent?: ReactNode;
  /** False면 테두리·배경 상자와 인터랙션 레이어를 그리지 않는다 (코드 전용, Variant=Truncate · Size=32px). Menu의 Search Tab */
  outlined?: boolean;
  /** Variant=Wrap의 줄 수 (기본 4) */
  rows?: number;
  /** Variant=Underline: 이 줄 수까지 늘고, 넘으면 안에서 스크롤 (기본 3) */
  maxLines?: number;
};

/** Size별 아이콘 크기 (Figma: 40px·32px 모두 16) */
const ICON_SIZE: Record<TextFieldSize, IconSize> = { "32px": 16, "40px": 16 };

export function TextField({
  leadingIcon,
  ariaLabel,
  error = false,
  trailingContent,
  className,
  variant = "truncate",
  size = "32px",
  outlined = true,
  rows = 4,
  maxLines = 3,
  ...rest
}: TextFieldProps) {
  if (variant === "underline") {
    return <UnderlineField ariaLabel={ariaLabel} leadingIcon={leadingIcon} maxLines={maxLines} className={className} {...rest} />;
  }
  if (variant === "wrap") {
    // Variant=Wrap: Size=40px와 같은 배경·테두리, 글자는 줄바꿈한다
    return (
      <label className={cn("group relative flex w-full items-start gap-xs rounded-md px-sm py-xs text-label-alternative", className)}>
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md bg-fill-alternative" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-line-neutral group-focus-within:ring-label-alternative"
        />
        <textarea
          aria-label={ariaLabel}
          rows={rows}
          className="relative min-w-0 flex-1 resize-none bg-transparent py-1 typo-body-2-regular text-label-normal caret-label-alternative outline-none placeholder:text-label-assistive"
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      </label>
    );
  }
  if (size === "40px") {
    return (
      <label
        className={cn(
          "group relative flex w-full items-center gap-xs rounded-md px-sm py-xs text-label-alternative",
          className,
        )}
      >
        {/* Background: fill/alternative, Error면 status/negative 5% */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-md",
            error ? "bg-status-negative opacity-[var(--opacity-5)]" : "bg-fill-alternative",
          )}
        />
        {/* Outlined: 안쪽 1px. 기본 line/neutral, 포커스 label/alternative, Error면 status/negative */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset",
            error ? "ring-status-negative" : "ring-line-neutral group-focus-within:ring-label-alternative",
          )}
        />
        {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE[size]} className="relative" />}
        <input
          aria-label={ariaLabel}
          aria-invalid={error || undefined}
          className={cn(
            "relative min-w-0 flex-1 truncate bg-transparent py-1 outline-none",
            "typo-body-2-regular text-label-normal placeholder:text-label-assistive",
            error ? "caret-status-negative" : "caret-label-alternative",
          )}
          {...rest}
        />
        {trailingContent && <span className="relative flex shrink-0 items-center gap-6">{trailingContent}</span>}
      </label>
    );
  }
  return (
    <label
      className={cn(
        "group flex w-full items-center gap-xs rounded-md pt-2xs pb-2xs pl-xs pr-sm",
        outlined ? "interaction" : "relative",
        "text-label-alternative [--interaction-color:var(--label-normal)]",
        className,
      )}
    >
      {/* Background (outlined=False면 없음) */}
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-md", !outlined && "hidden")}>
        {/* Background: Active일 때 fill/alternative, 레이어 74% */}
        <span className="absolute inset-0 hidden rounded-md bg-fill-alternative opacity-[var(--opacity-74)] group-focus-within:block" />
        {/* Outlined: 안쪽 1px. Figma 테두리는 안쪽(stroke INSIDE)이라 높이에 더해지지 않는다 → inset ring */}
        <span className="absolute inset-0 rounded-md group-focus-within:group-has-[input:placeholder-shown]:opacity-[var(--opacity-74)]">
          <span
            className={cn(
              "absolute inset-0 rounded-md ring-1 ring-inset",
              "ring-line-neutral group-focus-within:ring-line-strong",
            )}
          />
        </span>
      </span>
      {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE[size]} className="relative" />}
      <input
        aria-label={ariaLabel}
        className={cn(
          "relative min-w-0 flex-1 truncate bg-transparent py-1 outline-none",
          "typo-label-1-regular text-label-normal placeholder:text-label-assistive",
        )}
        {...rest}
      />
      {trailingContent && <span className="relative flex shrink-0 items-center gap-6">{trailingContent}</span>}
    </label>
  );
}

/** Variant=Underline (Figma 21:47547): 밑줄 하나, 여러 줄로 늘다가 maxLines를 넘으면 안에서 스크롤 */
function UnderlineField({
  ariaLabel,
  leadingIcon,
  maxLines,
  className,
  ...rest
}: Omit<TextFieldProps, "variant" | "size" | "rows" | "error" | "trailingContent"> & { maxLines: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // 내용 높이에 맞춰 늘린다 (최대 높이는 CSS max-height: maxLines줄)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [rest.value]);
  return (
    <label className={cn("relative flex w-full items-start gap-2xs pt-3xs pr-3xs pb-2xs pl-xs text-label-alternative", className)}>
      {leadingIcon && <Icon name={leadingIcon} size={ICON_SIZE["32px"]} className="relative mt-3xs" />}
      <textarea
        ref={ref}
        aria-label={ariaLabel}
        rows={1}
        className="relative min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1 typo-label-1-medium break-words text-label-normal caret-label-alternative outline-none [scrollbar-width:none] placeholder:text-label-assistive"
        style={{ maxHeight: `calc(${maxLines}lh + 2 * var(--space-1))` }}
        {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />
      {/* Outlined: 아래 2px 밑줄 */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-3xs rounded-full bg-label-normal" />
    </label>
  );
}
