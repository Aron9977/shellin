"use client";

import { useLayoutEffect, useRef, type FormEvent, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Text (Figma: TextField 안의 "Text" 인스턴스, 21:47553). TextField의 리소스: 입력란 안에 들어가는 글자 그 자체.
 * 상자·밑줄·아이콘 없이 커서와 글자만 있다. TextField가 이것을 품고(Box · Underline), 상자 없이 글자만 놓아야 하는 곳은
 * 이것을 바로 쓴다 (Task Detail의 제목 · 설명 · 메모: 평소에는 글자만 보이고, 상자는 Task Detail이 포커스 때만 그린다).
 * 이름이 DOM의 Text와 같아, 이 컴포넌트를 import한 파일에서는 DOM Text 타입을 쓰지 않는다 (Number와 같은 경우).
 * Figma 레이어: Cursor(1px) + 글자(Label 1/Medium, 한 줄 말줄임), 위아래 space/1
 * props (코드 먼저. Figma의 Text에는 아직 variant가 없다)
 *   Text Display = Truncate | Wrap → textDisplay (TextField의 Text Display 그대로)
 *     Truncate: 한 줄 input. 넘치면 말줄임
 *     Wrap: 내용만큼 아래로 느는 textarea. minLines 줄부터 시작해 maxLines 줄을 넘으면 안에서 스크롤
 *   Size = 32px | 40px → size: 글자 크기 (32px Label 1, 40px Body 2. TextField의 Size가 정하는 글자와 같다)
 *   Weight = Regular | Medium → weight
 *   Error → error(커서 status/negative), Disable → disable(글자 label/disable, 입력 불가)
 */
export type TextDisplay = "truncate" | "wrap";
export type TextSize = "32px" | "40px";
export type TextWeight = "regular" | "medium";

type InputEvent = FormEvent<HTMLInputElement | HTMLTextAreaElement>;

type TextProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "disabled" | "onInput"> & {
  textDisplay?: TextDisplay;
  size?: TextSize;
  weight?: TextWeight;
  error?: boolean;
  disable?: boolean;
  /** Text Display=Wrap: 처음 보이는 줄 수 (기본 1) */
  minLines?: number;
  /** Text Display=Wrap: 이 줄 수까지 늘고, 넘으면 안에서 스크롤 (기본 3) */
  maxLines?: number;
  /** 스크린리더용 이름 */
  ariaLabel?: string;
  onInput?: (e: InputEvent) => void;
};

const TEXT_CLASS: Record<TextSize, Record<TextWeight, string>> = {
  "32px": { regular: "typo-label-1-regular", medium: "typo-label-1-medium" },
  "40px": { regular: "typo-body-2-regular", medium: "typo-body-2-medium" },
};

/** 높이를 내용에 맞춘다 (최소·최대 높이는 CSS min-height · max-height) */
function fit(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

export function Text({
  textDisplay = "truncate",
  size = "32px",
  weight = "regular",
  error = false,
  disable = false,
  minLines = 1,
  maxLines = 3,
  ariaLabel,
  className,
  value,
  onInput,
  ...rest
}: TextProps) {
  const wrap = textDisplay === "wrap";
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => fit(ref.current), [value, wrap]);
  const look = cn(
    "relative min-w-0 flex-1 bg-transparent py-1 outline-none",
    TEXT_CLASS[size][weight],
    disable
      ? "text-label-disable placeholder:text-label-disable disabled:cursor-not-allowed"
      : "text-label-normal placeholder:text-label-assistive",
    error && !disable && "caret-status-negative",
  );
  if (!wrap) {
    return (
      <input
        aria-label={ariaLabel}
        aria-invalid={(error && !disable) || undefined}
        disabled={disable}
        className={cn(look, "truncate", className)}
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
      aria-invalid={(error && !disable) || undefined}
      disabled={disable}
      rows={minLines}
      className={cn(look, "resize-none overflow-y-auto break-words [scrollbar-width:none]", className)}
      style={{
        minHeight: `calc(${minLines}lh + 2 * var(--space-1))`,
        maxHeight: `calc(${Math.max(minLines, maxLines)}lh + 2 * var(--space-1))`,
      }}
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
