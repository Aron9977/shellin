"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { SolidButton } from "@/components/ui/SolidButton";
import { TextField } from "@/components/ui/TextField";
import { FEEDBACK_MAX_LENGTH } from "@/lib/db";

/**
 * Feedback Dialog (2026-12-16, Figma에 아직 없음 → 코드 먼저)
 * 개발자(메이커 팀)에게 메시지를 보내는 창. GNB 도움말(?) 아래 편지 버튼(letter)으로 연다. 보낸 메시지는 Supabase feedback 테이블에 쌓인다.
 * 모양은 디자인 시스템으로 만들었다
 *   판: background/elevated, radius/xl(16, 온보딩 Guide Popover 카드와 같음. 2026-12-16), 테두리 line/alternative, Shadow/Xlarge. 너비는 Alert 최대 너비(--size-alert-max-w, 480)를 그대로 쓴다
 *   Content: 안쪽 space/lg, 간격 space/md
 *     Title: Body 2/Bold, label/normal / Description: Label 1/Regular, label/alternative
 *     Title `피드백 보내기`, Description `불편한 점이나 바라는 점을 자유롭게 적어 주세요.` (2026-12-16)
 *     입력: TextField Variant=Box Large(여덟 줄, 넘으면 안에서 스크롤 + Scroll Bar), Character Number(최대 1000자)
 *   버튼: 오른쪽 끝에 Solid Button Small 두 개, 간격 space/xs. 취소 = Tertiary, 전송 = Primary
 *     전송은 글이 있고(공백만은 안 됨) 1000자 이하이며 보내는 중이 아닐 때만 켜진다. 보내는 중에는 "전송 중…"이고 입력·취소도 막는다
 * 동작: modal이면 화면 정중앙에 띄우고 뒤 전체를 overlay/dimmer로 덮는다(Alert와 같다). 열리면 입력란에 포커스.
 *   Esc·바깥 클릭·취소 → onCancel (보내는 중에는 닫히지 않는다). Tab은 창 안에서 돈다
 */
type FeedbackDialogProps = {
  /** 적은 메시지 */
  message: string;
  onMessageChange?: (message: string) => void;
  /** 보내는 중: 전송 버튼이 "전송 중…"이고 입력·취소·닫기를 막는다 */
  sending?: boolean;
  onCancel?: () => void;
  onSend?: () => void;
  /** 화면을 덮는 창으로 띄운다 (Alert의 modal과 같다) */
  modal?: boolean;
};

const graphemes = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const lengthOf = (value: string) => (graphemes ? Array.from(graphemes.segment(value)).length : Array.from(value).length);

export function FeedbackDialog({ message, onMessageChange, sending = false, onCancel, onSend, modal = false }: FeedbackDialogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canSend = !sending && message.trim().length > 0 && lengthOf(message) <= FEEDBACK_MAX_LENGTH;

  // 열리면 입력란에 포커스
  useEffect(() => {
    if (!modal) return;
    rootRef.current?.querySelector("textarea")?.focus();
  }, [modal]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!modal) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      if (!sending) onCancel?.();
    }
    if (e.key === "Tab") {
      const items = Array.from(rootRef.current?.querySelectorAll<HTMLElement>("textarea, button:not([disabled])") ?? []);
      if (items.length === 0) return;
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
      items[next].focus();
      e.preventDefault();
    }
  };

  const card = (
    <div
      ref={rootRef}
      role={modal ? "dialog" : undefined}
      aria-modal={modal || undefined}
      aria-label="피드백 보내기"
      onKeyDown={handleKeyDown}
      className="flex w-[var(--size-alert-max-w)] max-w-full flex-col gap-md rounded-xl border border-line-alternative bg-background-elevated p-lg shadow-xlarge"
    >
      <div className="flex flex-col gap-2xs">
        <p className="typo-body-2-bold text-label-normal">피드백 보내기</p>
        <p className="typo-label-1-regular text-label-alternative">불편한 점이나 바라는 점을 자유롭게 적어 주세요.</p>
      </div>
      <TextField
        variant="box-large"
        rows={8}
        ariaLabel="메시지"
        placeholder="메시지를 입력해 주세요"
        characterLimit={FEEDBACK_MAX_LENGTH}
        disable={sending}
        value={message}
        onChange={(e) => onMessageChange?.(e.target.value)}
      />
      <div className="flex items-center justify-end gap-xs">
        <SolidButton variant="tertiary" size="small" disable={sending} onClick={onCancel}>
          취소
        </SolidButton>
        <SolidButton variant="primary" size="small" disable={!canSend} aria-busy={sending || undefined} onClick={onSend}>
          {sending ? "전송 중…" : "전송"}
        </SolidButton>
      </div>
    </div>
  );

  if (!modal) return card;
  // 부모에 transform이 있으면 fixed가 그 안에 갇히므로 body에 그린다 (Alert와 같다)
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-dimmer p-lg"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && !sending) onCancel?.();
      }}
    >
      {card}
    </div>,
    document.body,
  );
}
