"use client";

import {
  useLayoutEffect,
  useRef,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * TextField (Figma: TextField, 21:43878)
 * 코드의 props (2026-12-10에 다시 나눴다. 이름은 코드 먼저 → Figma는 나중에)
 *   Variant = Box | Underline | Box Large → variant ("box" | "underline" | "box-large")
 *     Box: 테두리 상자. Underline: 아래 밑줄만. Box Large: 여러 줄을 미리 열어 둔 큰 상자(rows 줄, Size 없음)
 *   Text Display = Truncate | Wrap → textDisplay (Box · Underline)
 *     Truncate: 한 줄. 넘치면 말줄임(…)
 *     Wrap: 말줄임하지 않고 다 보여 준다. 글이 길면 아래로 늘고, maxLines 줄을 넘으면 그 안에서 스크롤
 *   Size = 32px | 40px → size (Box · Underline. Box Large에는 없다)
 *   Error → error (모든 Variant · Size), Disable → disable (모든 Variant · Size), Leading Icon → leadingIcon
 *   Trailing Content → trailingContent: 슬롯. Text Button뿐 아니라 무엇이든 넣는다 (모든 Variant)
 *   Input(값 있음) · Active(포커스)는 실제 입력 상태가 정한다
 * Figma variant와의 대응 (Figma는 아직 Variant = Truncate | Wrap | Underline)
 *   Figma Truncate → Variant=Box, Text Display=Truncate / Figma Wrap → Variant=Box, Text Display=Wrap
 *   Figma Underline → Variant=Underline / Box Large는 Figma에 아직 없다(이전 코드의 Variant=Wrap, Task Detail 메모)
 *
 * Variant=Box, Size=32px (Home 검색)
 *   라운드 radius/md, 안쪽 space/2xs(위아래)·space/xs(왼쪽)·space/sm(오른쪽), 간격 space/xs
 *   앞 아이콘 16 label/alternative, 글자 Label 1/Regular, 안내 문구 label/assistive
 *   Wrapper > Background (Active일 때만 보이는 배경 + 테두리)
 *     Background: Active=True면 fill/alternative, 레이어 74%. Active=False면 없음
 *     Outlined(안쪽 1px): Active=False면 line/neutral, Active=True면 line/strong
 *       Active=True이고 Input=False(비어 있음)면 Background 프레임 전체가 74% → 테두리도 74%
 *   Interaction: Figma TextField에는 없다. 다른 공용 컴포넌트처럼 label/normal 레이어를 맨 위에 깔아 hover·pressed만 보인다
 *   Error=True (2026-12-10, Size=40px와 같은 규칙): 배경 status/negative 5%, 테두리·커서 status/negative. 포커스가 없어도 보인다
 *   outlined (코드 전용, 2026-12-09): False면 Background·Outlined·Interaction 레이어를 그리지 않는다
 *     (아이콘과 글자만 남는다. 안쪽 여백은 그대로). Menu의 Search Tab: 검색칸이 메뉴 판에 바로 놓인다
 * Variant=Box, Size=40px (Figma Setting/Name 382:93150 안의 TextField. 설정 > 계정 닉네임, Task Detail 제목·설명)
 *   안쪽 위아래 space/xs·좌우 space/sm, 간격 space/xs, 글자 Body 2/Regular, 배경 fill/alternative
 *   테두리(안쪽 1px): 기본 line/neutral, Active(포커스) label/alternative
 *   Error=True: 배경 status/negative 5%(opacity/5), 테두리·커서 status/negative
 * Variant=Underline (Figma 21:47547 · Error 21:47561): 배경·테두리 없이 아래 밑줄만. 투두리스트·인박스 더블클릭 제목/설명 고치기
 *   Size=32px: Wrapper 위 space/3xs·아래 space/2xs·왼쪽 space/xs·오른쪽 space/3xs, 간격 space/2xs, 글자 Label 1/Medium
 *   Size=40px (Figma에서는 아직 10% 투명한 빈 시안. 값만 가져왔다): 위 space/3xs·아래 space/6·좌우 space/3xs, 글자 Body 2/Medium
 *   Outlined: 아래 2px(space/3xs) label/normal, 끝 둥글게. Error=True면 밑줄·커서 status/negative (배경은 없다)
 *   Leading Icon이 있을 때 (2026-12-10, Figma와 다르게): 왼쪽 여백 space/3xs(아이콘이 왼쪽 끝에 거의 붙는다),
 *     아이콘과 글자 사이 space/xs(8). 아이콘이 없으면 Figma 그대로 왼쪽 space/xs
 * Variant=Box Large: Size=40px 상자 모양 그대로 여러 줄 입력(textarea, rows 줄). Task Detail 메모
 * Disable=True (2026-12-10, Select의 Disable과 같은 규칙. Figma를 기준으로 삼지 않고 디자인 시스템 규칙으로 만들었다)
 *   입력할 수 없다(커서 not-allowed, 인터랙션 레이어 없음). 글자·안내 문구·아이콘 label/disable
 *   Box · Box Large: 배경 fill/alternative, 테두리 line/alternative (포커스·Error 모양 없음). Outlined=False면 상자 없이 글자만 흐려진다
 *   Underline: 밑줄 line/alternative
 *   Error와 함께 주면 Disable 모양이 이긴다. Trailing Content는 슬롯이라 쓰는 곳에서 끈다
 * (Figma 칠의 5%·16%·52%는 색 변수 자체의 알파라 따로 곱하지 않는다)
 */
export type TextFieldVariant = "box" | "underline" | "box-large";
export type TextFieldTextDisplay = "truncate" | "wrap";
export type TextFieldSize = "32px" | "40px";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "disabled"> & {
  variant?: TextFieldVariant;
  /** 넘치는 글을 어떻게 보일지. Truncate = 한 줄 말줄임, Wrap = 줄바꿈해 다 보여 준다 (Box · Underline) */
  textDisplay?: TextFieldTextDisplay;
  /** Box · Underline의 크기. Box Large에는 없다 */
  size?: TextFieldSize;
  /** Figma "Leading Icon" — 등록된 아이콘 이름. 주면 보이고, 안 주면 없다. 색은 label/alternative를 상속 */
  leadingIcon?: IconName;
  /** 스크린리더용 이름. placeholder만으로는 부족할 때 */
  ariaLabel?: string;
  /** Figma "Error" — 테두리(밑줄)·커서를 status/negative로. Box · Box Large는 배경도 status/negative 5% */
  error?: boolean;
  /** Figma "Disable" — 입력할 수 없다. 글자 label/disable, 상자는 fill/alternative + line/alternative, 밑줄은 line/alternative */
  disable?: boolean;
  /** Figma "Trailing Content" — 입력 오른쪽 슬롯. Text Button, Icon Button, 글자 수 등 무엇이든 넣는다 */
  trailingContent?: ReactNode;
  /** False면 테두리·배경 상자와 인터랙션 레이어를 그리지 않는다 (코드 전용, Variant=Box · Size=32px). Menu의 Search Tab */
  outlined?: boolean;
  /** Variant=Box Large의 줄 수 (기본 4) */
  rows?: number;
  /** Text Display=Wrap: 이 줄 수까지 늘고, 넘으면 안에서 스크롤 (기본 3) */
  maxLines?: number;
};

/** 글자 스타일: Variant × Size (Figma Text 레이어) */
const TEXT_CLASS = {
  box: { "32px": "typo-label-1-regular", "40px": "typo-body-2-regular" },
  underline: { "32px": "typo-label-1-medium", "40px": "typo-body-2-medium" },
} as const;

export function TextField({
  leadingIcon,
  ariaLabel,
  error: errorProp = false,
  disable = false,
  trailingContent,
  className,
  variant = "box",
  textDisplay = "truncate",
  size = "32px",
  outlined = true,
  rows = 4,
  maxLines = 3,
  ...rest
}: TextFieldProps) {
  // Disable이면 Error 모양을 그리지 않는다
  const error = errorProp && !disable;
  /** 아이콘 색(상속) */
  const tone = disable ? "cursor-not-allowed text-label-disable" : "text-label-alternative";
  /** 글자·안내 문구 색 */
  const textTone = disable
    ? "text-label-disable placeholder:text-label-disable disabled:cursor-not-allowed"
    : "text-label-normal placeholder:text-label-assistive";
  const trailing = trailingContent && <span className="relative flex shrink-0 items-center gap-6">{trailingContent}</span>;

  if (variant === "box-large") {
    // Size=40px 상자와 같은 배경·테두리, 여러 줄을 미리 열어 둔다
    return (
      <label className={cn("group relative flex w-full items-start gap-xs rounded-md px-sm py-xs", tone, className)}>
        <BoxBackground error={error} disable={disable} />
        <textarea
          aria-label={ariaLabel}
          aria-invalid={error || undefined}
          disabled={disable}
          rows={rows}
          className={cn(
            "relative min-w-0 flex-1 resize-none bg-transparent py-1 typo-body-2-regular outline-none",
            textTone,
            error ? "caret-status-negative" : "caret-label-alternative",
          )}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
        {trailing}
      </label>
    );
  }

  const wrap = textDisplay === "wrap";
  const textClass = TEXT_CLASS[variant][size];
  // Wrap이면 아이콘을 첫 줄 높이에 맞춘다 (글자 한 줄 + 위아래 space/1)
  const icon = leadingIcon && (
    <span
      className={cn(
        "relative flex shrink-0 items-center",
        wrap && cn(textClass, "h-[calc(1lh+2*var(--space-1))]"),
        // Underline: 아이콘과 글자 사이 space/xs (간격 space/2xs + space/2xs)
        variant === "underline" && "mr-2xs",
      )}
    >
      <Icon name={leadingIcon} size={16} />
    </span>
  );
  const field = (
    <FieldText
      wrap={wrap}
      maxLines={maxLines}
      ariaLabel={ariaLabel}
      error={error}
      disable={disable}
      className={cn(
        textClass,
        textTone,
        error ? "caret-status-negative" : (variant === "underline" || size === "40px") && "caret-label-alternative",
      )}
      {...rest}
    />
  );
  const align = wrap ? "items-start" : "items-center";

  if (variant === "underline") {
    return (
      <label
        className={cn(
          "relative flex w-full gap-2xs pt-3xs pr-3xs",
          tone,
          align,
          size === "40px" ? "pb-6 pl-3xs" : cn("pb-2xs", leadingIcon ? "pl-3xs" : "pl-xs"),
          className,
        )}
      >
        {icon}
        {field}
        {trailing}
        {/* Outlined: 아래 2px 밑줄. Error면 status/negative, Disable이면 line/alternative */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-3xs rounded-full",
            disable ? "bg-line-alternative" : error ? "bg-status-negative" : "bg-label-normal",
          )}
        />
      </label>
    );
  }

  if (size === "40px") {
    return (
      <label className={cn("group relative flex w-full gap-xs rounded-md px-sm py-xs", tone, align, className)}>
        <BoxBackground error={error} disable={disable} />
        {icon}
        {field}
        {trailing}
      </label>
    );
  }

  return (
    <label
      className={cn(
        "group flex w-full gap-xs rounded-md pt-2xs pb-2xs pl-xs pr-sm",
        align,
        outlined && !disable ? "interaction" : "relative",
        tone,
        "[--interaction-color:var(--label-normal)]",
        className,
      )}
    >
      {/* Error · Disable: 포커스와 상관없이 늘 보이는 상자 (Size=40px와 같은 규칙) */}
      {outlined && (error || disable) && <BoxBackground error={error} disable={disable} />}
      {/* Background (outlined=False면 없음) */}
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-md", (!outlined || error || disable) && "hidden")}>
        {/* Background: Active일 때 fill/alternative, 레이어 74% */}
        <span className="absolute inset-0 hidden rounded-md bg-fill-alternative opacity-[var(--opacity-74)] group-focus-within:block" />
        {/* Outlined: 안쪽 1px. Figma 테두리는 안쪽(stroke INSIDE)이라 높이에 더해지지 않는다 → inset ring */}
        <span className="absolute inset-0 rounded-md group-focus-within:group-has-[:placeholder-shown]:opacity-[var(--opacity-74)]">
          <span className="absolute inset-0 rounded-md ring-1 ring-inset ring-line-neutral group-focus-within:ring-line-strong" />
        </span>
      </span>
      {icon}
      {field}
      {trailing}
    </label>
  );
}

/** Size=40px · Box Large(그리고 Size=32px의 Error · Disable)의 Background + Outlined (늘 보이는 상자) */
function BoxBackground({ error, disable }: { error: boolean; disable: boolean }) {
  return (
    <>
      {/* Background: fill/alternative, Error면 status/negative 5% */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-md",
          error ? "bg-status-negative opacity-[var(--opacity-5)]" : "bg-fill-alternative",
        )}
      />
      {/* Outlined: 안쪽 1px. 기본 line/neutral, 포커스 label/alternative, Error면 status/negative, Disable이면 line/alternative */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset",
          disable ? "ring-line-alternative" : error ? "ring-status-negative" : "ring-line-neutral group-focus-within:ring-label-alternative",
        )}
      />
    </>
  );
}

/** 높이를 내용에 맞춘다 (최대 높이는 CSS max-height: maxLines줄) */
function fit(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * 입력 글자. Text Display=Truncate면 한 줄 input(넘치면 말줄임),
 * Wrap이면 내용만큼 늘어나는 textarea(maxLines 줄을 넘으면 안에서 스크롤)
 */
function FieldText({
  wrap,
  maxLines,
  ariaLabel,
  error,
  disable,
  className,
  value,
  onInput,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "disabled"> & {
  wrap: boolean;
  maxLines: number;
  ariaLabel?: string;
  error: boolean;
  disable: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => fit(ref.current), [value, wrap]);
  if (!wrap) {
    return (
      <input
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        disabled={disable}
        className={cn("relative min-w-0 flex-1 truncate bg-transparent py-1 outline-none", className)}
        value={value}
        onInput={onInput}
        {...rest}
      />
    );
  }
  return (
    <textarea
      ref={ref}
      aria-label={ariaLabel}
      aria-invalid={error || undefined}
      disabled={disable}
      rows={1}
      className={cn(
        "relative min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1 break-words outline-none [scrollbar-width:none]",
        className,
      )}
      style={{ maxHeight: `calc(${maxLines}lh + 2 * var(--space-1))` }}
      value={value}
      // 값을 밖에서 쥐지 않을 때(defaultValue)도 적는 대로 늘어난다
      onInput={(e) => {
        fit(e.currentTarget);
        (onInput as ((e: FormEvent<HTMLTextAreaElement>) => void) | undefined)?.(e);
      }}
      {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
    />
  );
}
