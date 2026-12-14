import type { ReactNode } from "react";
import type { MatchRange } from "./search";

/**
 * 검색어 강조 (2026-12-14, GNB 인박스 검색의 highlight와 같은 로직을 따로 뺐다. Task Search가 쓴다)
 * 문구에서 검색어가 나온 자리(ranges, lib/search.ts의 findKeyword)를 감싼다.
 * active면 denotives/skyblue, 아니면 원래 글자색으로 --duration-inbox-filter 동안 부드럽게 바뀐다.
 * 나온 자리가 없으면 문구를 그대로 돌려준다.
 */
export function highlight(text: string, ranges: MatchRange[], active = true): ReactNode {
  if (ranges.length === 0) return text;
  const parts: ReactNode[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    if (start > from) parts.push(text.slice(from, start));
    parts.push(
      <span
        key={start}
        className={[
          "transition-colors duration-[var(--duration-inbox-filter)] ease-[var(--ease-inbox-filter)] motion-reduce:transition-none",
          active ? "text-denotives-skyblue" : "text-current",
        ].join(" ")}
      >
        {text.slice(start, end)}
      </span>,
    );
    from = end;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}
