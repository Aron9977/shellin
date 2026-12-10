import { cn } from "@/lib/cn";

/**
 * Character Number (Figma: TextField 안의 Character Number, 21:44356). TextField의 리소스 (2026-12-10에 TextField에서 따로 뺐다)
 * 글자 수 표시 "2/20": 적은 글자 수(Count) / 넣을 수 있는 글자 수(Limit)
 * props: Count → count, Limit → limit, Disable → disable
 *   TextField는 characterLimit을 받으면 적은 글자 수를 직접 세어 넘긴다 (쓰는 곳에서 Count를 따로 넣지 않는다)
 * 모양: Caption 1 (Count는 Bold, "/Limit"은 Regular), label/alternative
 *   Count가 Limit을 넘으면 status/negative, Disable이면 label/disable
 */
type CharacterNumberProps = {
  /** 적은 글자 수 */
  count: number;
  /** 넣을 수 있는 글자 수 */
  limit: number;
  /** 입력할 수 없는 TextField의 글자 수 (label/disable) */
  disable?: boolean;
};

export function CharacterNumber({ count, limit, disable = false }: CharacterNumberProps) {
  return (
    <p
      aria-label={`${limit}자 중 ${count}자`}
      className={cn(
        "shrink-0 whitespace-nowrap typo-caption-1-regular",
        disable ? "text-label-disable" : count > limit ? "text-status-negative" : "text-label-alternative",
      )}
    >
      <span className="typo-caption-1-bold">{count}</span>/{limit}
    </p>
  );
}
