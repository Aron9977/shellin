"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";
import { CharacterNumber } from "./CharacterNumber";
import { Icon, type IconName } from "./Icon";

/**
 * TextField (Figma: TextField, 21:43878)
 * 코드의 props (2026-12-10에 다시 나눴다. 이름은 코드 먼저 → Figma는 나중에)
 *   Variant = Box | Underline | Plain | Box Large → variant ("box" | "underline" | "plain" | "box-large")
 *     Box: 테두리 상자. Underline: 아래 밑줄만. Box Large: 여러 줄을 미리 열어 둔 큰 상자(rows 줄, Size 없음)
 *     Plain (2026-12-10, Figma에 아직 없음 → 코드 먼저): 상자·밑줄 없이 글자만. 다른 상자 안에 넣어 쓴다 (Task Detail의 설명: 제목 Underline 아래)
 *       좌우·위아래 space/3xs, 글자 Size=32px Label 1/Regular · Size=40px Body 2/Regular. Active·Error 모양은 커서 색뿐이다
 *   Text Display = Truncate | Wrap → textDisplay (Box · Underline)
 *     Truncate: 한 줄. 넘치면 말줄임(…)
 *     Wrap: 말줄임하지 않고 다 보여 준다. 글이 길면 아래로 늘고, maxLines 줄을 넘으면 그 안에서 스크롤
 *   Size = 32px | 40px → size (Box · Underline. Box Large에는 없다)
 *   Active → active: 입력하려고 활성화(포커스)했을 때의 모양. 실제로 포커스하면 저절로 Active가 되고,
 *     active를 주면 포커스가 없어도 그 모양으로 고정한다 (스토리에서 모양을 볼 때, 늘 강조해 둘 때)
 *   Error → error, Disable → disable (모든 Variant · Size), Leading Icon → leadingIcon
 *   Trailing Content → trailingContent: 슬롯. Text Button뿐 아니라 무엇이든 넣는다 (모든 Variant)
 *   입력 상자 위·아래 (Figma Title · Plain Text · Character Number. 주면 보인다)
 *     Title → heading (Select의 Heading과 같은 이름. HTML title 속성과 겹치지 않게): 상자 위 제목
 *     Plain Text ┗ Supporting Text → supportingText: 상자 아래 보조 문구
 *     Plain Text ┗ Error Message → errorMessage: Error=True일 때 보조 문구 자리에 대신 나오는 문구(status/negative)
 *     Character Number → characterLimit: 글자 수 "0/20". 넘으면 status/negative
 *   Input(값 있음)은 실제 입력값이 정한다
 * Figma variant와의 대응 (Figma는 아직 Variant = Truncate | Wrap | Underline)
 *   Figma Truncate → Variant=Box, Text Display=Truncate / Figma Wrap → Variant=Box, Text Display=Wrap
 *   Figma Underline → Variant=Underline / Box Large는 Figma에 아직 없다(이전 코드의 Variant=Wrap, Task Detail 메모)
 *
 * 모양 (Active=False → Active=True)
 * Variant=Box, Size=32px (Home 검색)
 *   라운드 radius/md, 안쪽 space/2xs(위아래)·space/xs(왼쪽)·space/sm(오른쪽), 간격 space/xs
 *   앞 아이콘 16 label/alternative, 글자 Label 1/Regular, 안내 문구 label/assistive
 *   Background: 없음 → fill/alternative, 레이어 74%
 *   Outlined(안쪽 1px): line/neutral → line/strong (비어 있으면 Background 프레임 전체가 74% → 테두리도 74%)
 *   Interaction: Figma TextField에는 없다. 다른 공용 컴포넌트처럼 label/normal 레이어를 맨 위에 깔아 hover·pressed만 보인다
 * Variant=Box, Size=40px (설정 > 계정 닉네임, Task Detail 제목·설명)
 *   안쪽 위아래 space/xs·좌우 space/sm, 간격 space/xs, 글자 Body 2/Regular, 배경 fill/alternative
 *   Outlined(안쪽 1px): line/neutral → label/alternative
 * Variant=Underline (Figma 21:47533 → 21:47547): 배경·테두리 없이 아래 밑줄만. 투두리스트·인박스 더블클릭 제목/설명 고치기
 *   Size=32px: Wrapper 위 space/3xs·아래 space/2xs·왼쪽 space/xs·오른쪽 space/3xs, 간격 space/2xs, 글자 Label 1/Medium
 *   Size=40px (Figma에서는 아직 10% 투명한 빈 시안. 값만 가져왔다): 위 space/3xs·아래 space/6·좌우 space/3xs, 글자 Body 2/Medium
 *   Outlined(아래 1.5px = space/1 + 반 헤어라인, 끝 둥글게. 2026-12-10 요청: 2px는 Active일 때 굵어 보여 조금 얇게. 상태가 바뀌어도 굵기는 같다):
 *     line/neutral → label/normal (2026-12-10: 이전에는 늘 label/normal)
 *   Leading Icon이 있을 때 (2026-12-10, Figma와 다르게): 왼쪽 여백 space/3xs, 아이콘과 글자 사이 space/xs(8)
 * Variant=Box Large: Size=40px 상자 모양 그대로 여러 줄 입력(textarea, rows 줄). Task Detail 메모
 * Error=True: 테두리(밑줄)·커서 status/negative. Box · Box Large는 배경도 status/negative 5%. 포커스와 상관없이 보인다
 * Disable=True (Select의 Disable과 같은 규칙): 입력할 수 없다(커서 not-allowed, 인터랙션 레이어 없음, Active 모양 없음)
 *   글자·안내 문구·아이콘 label/disable. Box · Box Large 배경 fill/alternative + 테두리 line/alternative. Underline 밑줄 line/alternative
 *   Error와 함께 주면 Disable 모양이 이긴다. Trailing Content는 슬롯이라 쓰는 곳에서 끈다
 * 위·아래 글 (Figma Title · Plain Text): 상자와 간격 space/2xs
 *   Title: Size=32px Caption 1/Medium, Size=40px · Box Large Label 2/Bold, label/neutral
 *   Plain Text: Caption 1/Regular, 레이어 88%. Supporting Text label/alternative, Error Message status/negative
 *   Character Number: 리소스 Character Number (Caption 1, 숫자 Bold + "/20" Regular, label/alternative. 넘으면 status/negative).
 *     글자 수는 화면에 한 글자로 보이는 단위로 센다(이모지·결합 문자도 한 글자). 앞뒤 공백도 센다
 *     자리는 아래 줄 오른쪽 끝(설정 > 닉네임 Figma 382:93150과 같게. Figma TextField 컴포넌트는 위 오른쪽)
 * (Figma 칠의 5%·16%·52%는 색 변수 자체의 알파라 따로 곱하지 않는다)
 */
export type TextFieldVariant = "box" | "underline" | "plain" | "box-large";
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
  /** Figma "Active" — 입력하려고 활성화했을 때의 모양으로 고정한다. 주지 않으면 실제 포커스를 따른다 */
  active?: boolean;
  /** Figma "Error" — 테두리(밑줄)·커서를 status/negative로. Box · Box Large는 배경도 status/negative 5% */
  error?: boolean;
  /** Figma "Disable" — 입력할 수 없다. 글자 label/disable, 상자는 fill/alternative + line/alternative, 밑줄은 line/alternative */
  disable?: boolean;
  /** Figma "Title" — 입력 상자 위 제목. 주면 보인다 */
  heading?: string;
  /** Figma "Plain Text" ┗ "Supporting Text" — 입력 상자 아래 보조 문구. 주면 보인다 */
  supportingText?: string;
  /** Figma "Plain Text" ┗ "Error Message" — Error=True일 때 보조 문구 자리에 대신 나온다 (status/negative) */
  errorMessage?: string;
  /** Figma "Character Number" — 글자 수 제한. 주면 아래 오른쪽에 "글자 수/제한"이 보이고, 넘으면 status/negative (입력을 자르지는 않는다) */
  characterLimit?: number;
  /** Figma "Trailing Content" — 입력 오른쪽 슬롯. Text Button, Icon Button, 글자 수 등 무엇이든 넣는다 */
  trailingContent?: ReactNode;
  /** Variant=Box Large의 줄 수 (기본 4) */
  rows?: number;
  /** Text Display=Wrap: 이 줄 수까지 늘고, 넘으면 안에서 스크롤 (기본 3) */
  maxLines?: number;
};

/** 글자 스타일: Variant × Size (Figma Text 레이어) */
const TEXT_CLASS = {
  box: { "32px": "typo-label-1-regular", "40px": "typo-body-2-regular" },
  underline: { "32px": "typo-label-1-medium", "40px": "typo-body-2-medium" },
  plain: { "32px": "typo-label-1-regular", "40px": "typo-body-2-regular" },
} as const;

type InputEvent = FormEvent<HTMLInputElement | HTMLTextAreaElement>;

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
/** 글자 수: 화면에 한 글자로 보이는 단위로 센다 (이모지·결합 문자도 한 글자) */
function countCharacters(value: string): number {
  return segmenter ? Array.from(segmenter.segment(value)).length : Array.from(value).length;
}

export function TextField({
  leadingIcon,
  ariaLabel,
  active: activeProp = false,
  error: errorProp = false,
  disable = false,
  heading,
  supportingText,
  errorMessage,
  characterLimit,
  trailingContent,
  className,
  variant = "box",
  textDisplay = "truncate",
  size = "32px",
  rows = 4,
  maxLines = 3,
  id: idProp,
  onInput,
  ...rest
}: TextFieldProps) {
  const ownId = useId();
  const id = idProp ?? ownId;
  // Disable이면 Error · Active 모양을 그리지 않는다
  const error = errorProp && !disable;
  const active = activeProp && !disable;

  // 글자 수: 값을 밖에서 쥐지 않을 때(defaultValue)는 적은 글을 직접 센다
  const [typed, setTyped] = useState<string | null>(null);
  const counting = characterLimit !== undefined;
  const count = countCharacters(String(rest.value ?? typed ?? rest.defaultValue ?? ""));
  const handleInput =
    counting || onInput
      ? (e: InputEvent) => {
          if (counting) setTyped(e.currentTarget.value);
          (onInput as ((e: InputEvent) => void) | undefined)?.(e);
        }
      : undefined;

  // 위·아래 글. 하나라도 있으면 상자를 세로 묶음으로 감싼다 (없으면 상자만 그대로)
  const message = error ? (errorMessage ?? supportingText) : supportingText;
  const framed = Boolean(heading) || Boolean(message) || counting;
  const messageId = message ? `${id}-message` : undefined;
  const fieldClassName = framed ? undefined : className;

  /** 아이콘 색(상속) */
  const tone = disable ? "cursor-not-allowed text-label-disable" : "text-label-alternative";
  /** 글자·안내 문구 색 */
  const textTone = disable
    ? "text-label-disable placeholder:text-label-disable disabled:cursor-not-allowed"
    : "text-label-normal placeholder:text-label-assistive";
  const trailing = trailingContent && <span className="relative flex shrink-0 items-center gap-6">{trailingContent}</span>;
  /** Active 모양 고정 (group-data-[active]) */
  const dataActive = active ? "" : undefined;

  const renderField = () => {
    if (variant === "box-large") {
      // Size=40px 상자와 같은 배경·테두리, 여러 줄을 미리 열어 둔다
      return (
        <label
          data-active={dataActive}
          className={cn("group relative flex w-full items-start gap-xs rounded-md px-sm py-xs", tone, fieldClassName)}
        >
          <BoxBackground error={error} disable={disable} />
          <textarea
            id={id}
            aria-label={ariaLabel}
            aria-invalid={error || undefined}
            aria-describedby={messageId}
            disabled={disable}
            rows={rows}
            className={cn(
              "relative min-w-0 flex-1 resize-none bg-transparent py-1 typo-body-2-regular outline-none",
              textTone,
              error ? "caret-status-negative" : "caret-label-alternative",
            )}
            onInput={handleInput}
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
        id={id}
        wrap={wrap}
        maxLines={maxLines}
        ariaLabel={ariaLabel}
        aria-describedby={messageId}
        error={error}
        disable={disable}
        className={cn(
          textClass,
          textTone,
          error ? "caret-status-negative" : (variant !== "box" || size === "40px") && "caret-label-alternative",
        )}
        onInput={handleInput}
        {...rest}
      />
    );
    const align = wrap ? "items-start" : "items-center";

    if (variant === "plain") {
      // 상자·밑줄 없이 글자만 (다른 상자 안에 넣어 쓴다)
      return (
        <label data-active={dataActive} className={cn("group relative flex w-full gap-2xs p-3xs", tone, align, fieldClassName)}>
          {icon}
          {field}
          {trailing}
        </label>
      );
    }

    if (variant === "underline") {
      return (
        <label
          data-active={dataActive}
          className={cn(
            "group relative flex w-full gap-2xs pt-3xs pr-3xs",
            tone,
            align,
            size === "40px" ? "pb-6 pl-3xs" : cn("pb-2xs", leadingIcon ? "pl-3xs" : "pl-xs"),
            fieldClassName,
          )}
        >
          {icon}
          {field}
          {trailing}
          {/* Outlined: 아래 1.5px 밑줄. line/neutral → Active label/normal. Error면 status/negative, Disable이면 line/alternative */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-[calc(var(--space-1)+var(--size-half-hairline))] rounded-full",
              disable
                ? "bg-line-alternative"
                : error
                  ? "bg-status-negative"
                  : "bg-line-neutral group-focus-within:bg-label-normal group-data-[active]:bg-label-normal",
            )}
          />
        </label>
      );
    }

    if (size === "40px") {
      return (
        <label
          data-active={dataActive}
          className={cn("group relative flex w-full gap-xs rounded-md px-sm py-xs", tone, align, fieldClassName)}
        >
          <BoxBackground error={error} disable={disable} />
          {icon}
          {field}
          {trailing}
        </label>
      );
    }

    return (
      <label
        data-active={dataActive}
        className={cn(
          "group flex w-full gap-xs rounded-md pt-2xs pb-2xs pl-xs pr-sm",
          align,
          disable ? "relative" : "interaction",
          tone,
          "[--interaction-color:var(--label-normal)]",
          fieldClassName,
        )}
      >
        {error || disable ? (
          // Error · Disable: 포커스와 상관없이 늘 보이는 상자 (Size=40px와 같은 규칙)
          <BoxBackground error={error} disable={disable} />
        ) : (
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-md">
            {/* Background: Active일 때 fill/alternative, 레이어 74% */}
            <span className="absolute inset-0 hidden rounded-md bg-fill-alternative opacity-[var(--opacity-74)] group-focus-within:block group-data-[active]:block" />
            {/* Outlined: 안쪽 1px. Figma 테두리는 안쪽(stroke INSIDE)이라 높이에 더해지지 않는다 → inset ring */}
            <span className="absolute inset-0 rounded-md group-focus-within:group-has-[:placeholder-shown]:opacity-[var(--opacity-74)] group-data-[active]:group-has-[:placeholder-shown]:opacity-[var(--opacity-74)]">
              <span className="absolute inset-0 rounded-md ring-1 ring-inset ring-line-neutral group-focus-within:ring-line-strong group-data-[active]:ring-line-strong" />
            </span>
          </span>
        )}
        {icon}
        {field}
        {trailing}
      </label>
    );
  };

  if (!framed) return renderField();

  return (
    <div className={cn("flex w-full flex-col gap-2xs", className)}>
      {heading && (
        <label
          htmlFor={id}
          className={cn(
            "w-full text-label-neutral",
            variant === "box-large" || size === "40px" ? "typo-label-2-bold" : "typo-caption-1-medium",
          )}
        >
          {heading}
        </label>
      )}
      {renderField()}
      {(message || counting) && (
        <div className="flex w-full items-start gap-xs opacity-[var(--opacity-88)]">
          <p
            id={messageId}
            role={error && message ? "alert" : undefined}
            className={cn(
              "min-w-0 flex-1 typo-caption-1-regular",
              disable ? "text-label-disable" : error ? "text-status-negative" : "text-label-alternative",
            )}
          >
            {message}
          </p>
          {counting && <CharacterNumber count={count} limit={characterLimit} disable={disable} />}
        </div>
      )}
    </div>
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
      {/* Outlined: 안쪽 1px. line/neutral → Active label/alternative. Error면 status/negative, Disable이면 line/alternative */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset",
          disable
            ? "ring-line-alternative"
            : error
              ? "ring-status-negative"
              : "ring-line-neutral group-focus-within:ring-label-alternative group-data-[active]:ring-label-alternative",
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
}: Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "disabled" | "onInput"> & {
  wrap: boolean;
  maxLines: number;
  ariaLabel?: string;
  error: boolean;
  disable: boolean;
  onInput?: (e: InputEvent) => void;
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
        onInput?.(e);
      }}
      {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
    />
  );
}
