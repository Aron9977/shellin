/**
 * 닉네임(display_name) 유효성 검사 (설정 > 계정). 화면과 분리해 두어 Supabase(백엔드)에서도 같은 규칙을 쓸 수 있게 한다.
 * 정책: docs/PRD.md 5장 "설정 화면 > 닉네임"
 *   - 앞뒤 공백은 지우고 센다. 길이는 사용자에게 한 글자로 보이는 단위(Grapheme Cluster)로 1~20자
 *   - 허용: 모든 언어의 문자, 숫자, 이모지, 중간 공백, 특수문자 - _ .
 *   - 허용하지 않음: 줄바꿈·제어 문자, 그 밖의 특수문자
 *   - 오류는 하나만: 미입력 → 최대 길이 초과 → 허용되지 않는 문자 순서
 */

export const DISPLAY_NAME_MAX = 20;

export type DisplayNameError = "empty" | "tooLong" | "invalidChars";

/** 상태별 문구 (닉네임 정책 4장). 정해진 문구를 그대로 쓴다 */
export const DISPLAY_NAME_MESSAGES = {
  supporting: "20자 이내로 입력해 주세요.",
  empty: "닉네임을 입력해 주세요.",
  tooLong: "닉네임은 최대 20자까지 입력할 수 있어요.",
  invalidChars: "사용할 수 없는 문자가 포함되어 있어요.",
  saveFailed: "닉네임을 저장하지 못했어요. 다시 시도해 주세요.",
  saved: "닉네임이 변경되었어요.",
} as const;

/** 앞뒤 공백 제거 (저장 전, 길이 셀 때) */
export function normalizeDisplayName(value: string): string {
  return value.trim();
}

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

/** 사용자에게 보이는 글자 수 (이모지·결합 문자도 한 글자) */
export function countGraphemes(value: string): number {
  if (!segmenter) return Array.from(value).length;
  return Array.from(segmenter.segment(value)).length;
}

/**
 * 한 글자(Grapheme)가 허용되는지.
 * 문자(\p{L}) + 결합 표시(\p{M}), 숫자(\p{N}), 공백 한 칸, - _ . , 이모지(그림 문자·피부색·ZWJ·변형 선택자·국기·키캡)
 */
const ALLOWED_GRAPHEME =
  /^(?:[\p{L}\p{N}][\p{M}]*|[ \-_.]|(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\uFE0F?\u20E3)(?:[\uFE0F\u200D\p{Emoji_Modifier}\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3])*)$/u;

export function hasOnlyAllowedChars(value: string): boolean {
  if (/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)) return false; // 줄바꿈·제어 문자
  if (!segmenter) return Array.from(value).every((ch) => ALLOWED_GRAPHEME.test(ch));
  for (const { segment } of segmenter.segment(value)) {
    if (!ALLOWED_GRAPHEME.test(segment)) return false;
  }
  return true;
}

/** 오류 하나 (없으면 null). 우선순위: 미입력 → 최대 길이 초과 → 허용되지 않는 문자 */
export function validateDisplayName(value: string): DisplayNameError | null {
  const name = normalizeDisplayName(value);
  if (name.length === 0) return "empty";
  if (countGraphemes(name) > DISPLAY_NAME_MAX) return "tooLong";
  if (!hasOnlyAllowedChars(name)) return "invalidChars";
  return null;
}

/** 저장할 수 있는지: 유효하고, 저장된 값과 다르다 (저장 중인지는 화면이 따로 본다) */
export function canSaveDisplayName(value: string, saved: string): boolean {
  return validateDisplayName(value) === null && normalizeDisplayName(value) !== saved;
}
