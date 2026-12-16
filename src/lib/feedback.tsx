"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { sendFeedback } from "./db";
import { useSettings } from "./settings-store";
import { getSupabase } from "./supabase";
import { useTaskStore } from "./task-store";

export const FEEDBACK_SENT_MESSAGE = "메시지를 보냈어요. 고마워요!";
export const FEEDBACK_FAILED_MESSAGE = "메시지를 보내지 못했어요. 다시 시도해 주세요.";
export const FEEDBACK_SIGN_IN_MESSAGE = "로그인하면 메시지를 보낼 수 있어요.";

/**
 * GNB 편지 버튼 → Feedback Dialog (2026-12-16). 홈과 설정 화면이 같이 쓴다.
 * 보내면 Supabase feedback 테이블에 넣고 창을 닫은 뒤 Toast. 실패하면 창과 적은 글을 그대로 두고 Toast로 알린다.
 * 로그인하지 않았으면(데모) 보내지 않고 Toast로 알린다
 */
export function useFeedbackDialog() {
  const { user } = useSettings();
  const { notify } = useTaskStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const close = () => {
    setOpen(false);
    setMessage("");
  };

  const send = async () => {
    const supabase = getSupabase();
    if (!supabase || !user) return notify(FEEDBACK_SIGN_IN_MESSAGE);
    setSending(true);
    try {
      await sendFeedback(supabase, message, pathname ?? "/");
      close();
      notify(FEEDBACK_SENT_MESSAGE);
    } catch {
      notify(FEEDBACK_FAILED_MESSAGE);
    } finally {
      setSending(false);
    }
  };

  const dialog = open ? (
    <FeedbackDialog
      modal
      message={message}
      onMessageChange={setMessage}
      sending={sending}
      onCancel={close}
      onSend={() => void send()}
    />
  ) : null;

  return { openFeedback: () => setOpen(true), feedbackDialog: dialog };
}
