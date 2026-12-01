/**
 * 일정 검색 (인박스 검색창)
 * 문구에서 검색어가 나오는 자리를 [시작, 끝) 목록으로 돌려준다. 영문은 대소문자를 무시한다.
 *
 * 기본은 쓴 그대로 찾는다. 한글을 조합하는 중(composing)에는 다음 글자를 치는 순간
 * 그 첫 자음이 앞 글자의 받침으로 먼저 붙기 때문에(케이크: 케 → 켕 → 케이), 그 경우만 함께 찾는다.
 *   "켕"     → "켕", 또는 "케" + 첫소리 ㅇ인 다음 음절 ("케이크"의 "케이")
 *   "닭"     → "닭", 또는 "달" + 첫소리 ㄱ인 다음 음절 (겹받침은 나눠 본다)
 *   "점ㅅ"   → "점ㅅ", 또는 "점" + 첫소리 ㅅ인 음절 ("점심")
 * 받침 없는 글자는 쓴 그대로만 찾는다 ("아"는 "안"과 맞지 않는다).
 */
export type MatchRange = [start: number, end: number];

const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const MEDIALS = 21;
const FINALS = 28;
/** 첫소리 19개 (호환 자모) */
const INITIAL_JAMO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
/** 받침 1~27 (0은 받침 없음) */
const FINAL_JAMO = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
/** 겹받침 → [앞 받침, 다음 음절 첫소리] */
const SPLIT_FINAL: Record<string, [string, string]> = {
  ㄳ: ["ㄱ", "ㅅ"],
  ㄵ: ["ㄴ", "ㅈ"],
  ㄶ: ["ㄴ", "ㅎ"],
  ㄺ: ["ㄹ", "ㄱ"],
  ㄻ: ["ㄹ", "ㅁ"],
  ㄼ: ["ㄹ", "ㅂ"],
  ㄽ: ["ㄹ", "ㅅ"],
  ㄾ: ["ㄹ", "ㅌ"],
  ㄿ: ["ㄹ", "ㅍ"],
  ㅀ: ["ㄹ", "ㅎ"],
  ㅄ: ["ㅂ", "ㅅ"],
};

type Syllable = { initial: string; medial: number; final: string };

function syllable(char: string | undefined): Syllable | null {
  if (!char) return null;
  const code = char.charCodeAt(0);
  if (code < HANGUL_FIRST || code > HANGUL_LAST) return null;
  const index = code - HANGUL_FIRST;
  return {
    initial: INITIAL_JAMO[Math.floor(index / (MEDIALS * FINALS))],
    medial: Math.floor(index / FINALS) % MEDIALS,
    final: FINAL_JAMO[index % FINALS].trim(),
  };
}


/**
 * 조합 중인 마지막 글자 last가 text의 at 자리에서 시작하는 글자들과 맞으면, 맞는 글자 수(1 또는 2)를 돌려준다. 안 맞으면 0
 */
function matchComposing(last: string, text: string, at: number): number {
  const char = text[at];
  if (char === undefined) return 0;
  if (char === last) return 1;
  const target = syllable(char);

  // 끝에 홑자음만 쳤으면 그 자음으로 시작하는 음절 ("점ㅅ" → "점심")
  if (!syllable(last)) {
    return target && INITIAL_JAMO.includes(last) && target.initial === last ? 1 : 0;
  }

  const typed = syllable(last)!;
  // 받침 없는 글자는 위의 "쓴 그대로"만
  if (!typed.final || !target || target.initial !== typed.initial || target.medial !== typed.medial) return 0;
  // 받침이 사실은 다음 음절의 첫소리 (켕 → 케 + 이, 닭 → 달 + 기)
  const [kept, nextInitial] = SPLIT_FINAL[typed.final] ?? ["", typed.final];
  if (target.final === kept && syllable(text[at + 1])?.initial === nextInitial) return 2;
  return 0;
}

export function findKeyword(text: string, keyword: string, composing = false): MatchRange[] {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return [];
  const haystack = text.toLowerCase();
  const ranges: MatchRange[] = [];

  if (!composing) {
    for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, at + needle.length)) {
      ranges.push([at, at + needle.length]);
    }
    return ranges;
  }

  const head = needle.slice(0, -1);
  const last = needle.slice(-1);
  for (let at = 0; at <= haystack.length - needle.length; ) {
    if (haystack.startsWith(head, at)) {
      const length = matchComposing(last, haystack, at + head.length);
      if (length > 0) {
        ranges.push([at, at + head.length + length]);
        at += head.length + length;
        continue;
      }
    }
    at += 1;
  }
  return ranges;
}
