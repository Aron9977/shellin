/**
 * 일정 검색 (인박스 검색창)
 * 문구에서 검색어가 나오는 자리를 [시작, 끝) 목록으로 돌려준다. 영문은 대소문자를 무시한다.
 *
 * 한글을 조합하는 중(composing)에는 마지막 글자가 아직 확정되지 않았으므로,
 * 마지막 글자를 "그 글자로 시작하는 음절"로 보고 찾는다. 검색어의 나머지는 그대로 일치해야 한다.
 *   "ㅋ"   → 첫소리가 ㅋ인 음절 (케, 크 …)
 *   "케"   → 케, 켁, 켄 … (받침이 붙을 수 있다)
 *   "고"   → 고, 과, 괘, 괴 … (모음이 이어질 수 있다)
 *   "켕"   → 켕 그대로, 또는 "케" + 첫소리 ㅇ인 다음 음절 (케이크의 "케이")
 *   "닭"을 치는 중 "달" → 달, 닭, 닮 … 또는 "다" + 첫소리 ㄹ인 다음 음절
 * 조합이 끝나면 쓴 그대로 찾는다.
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
/** 모음 뒤에 모음이 더 붙어 바뀌는 경우 (ㅗ → ㅘ ㅙ ㅚ, ㅜ → ㅝ ㅞ ㅟ, ㅡ → ㅢ). 모음 순서 번호 */
const MEDIAL_GROWS: Record<number, number[]> = { 8: [9, 10, 11], 13: [14, 15, 16], 18: [19] };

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

/** 받침 a 뒤에 자음이 더 붙어 b가 될 수 있는지 (ㄹ → ㄺ 등) */
function finalGrowsTo(a: string, b: string) {
  return SPLIT_FINAL[b]?.[0] === a;
}

/**
 * 조합 중인 마지막 글자 last가 text의 at 자리에서 시작하는 글자들과 맞으면, 맞는 글자 수(1 또는 2)를 돌려준다. 안 맞으면 0
 */
function matchComposing(last: string, text: string, at: number): number {
  const char = text[at];
  if (char === undefined) return 0;
  if (char === last) return 1;
  const target = syllable(char);

  // 홑자모: 자음이면 그 자음으로 시작하는 음절
  if (!syllable(last)) {
    return target && INITIAL_JAMO.includes(last) && target.initial === last ? 1 : 0;
  }

  const typed = syllable(last)!;
  if (!target || target.initial !== typed.initial) return 0;

  if (!typed.final) {
    // 받침 없이 친 음절: 같은 모음(또는 이어질 모음)이면 받침은 무엇이든 된다
    const medialOk = target.medial === typed.medial || MEDIAL_GROWS[typed.medial]?.includes(target.medial);
    return medialOk ? 1 : 0;
  }

  if (target.medial !== typed.medial) return 0;
  // 받침에 자음이 더 붙는 중 (달 → 닭)
  if (finalGrowsTo(typed.final, target.final)) return 1;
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
