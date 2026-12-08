import { Children, Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Divider } from "./Divider";

/**
 * List Section (Figma: List Section, 381:80754)
 * 관련된 List Cell을 제목 아래 하나의 그룹으로 묶는 목록 상자. 설정 메뉴나 정보 목록을 주제별로 나눌 때 쓴다.
 * variant 속성 → props: Property 1 = Default (하나), Title → title (주면 보임, Figma 기본 True)
 * Figma 레이어
 *   간격 space/xs
 *   Title: 왼쪽 space/2xs, Label 2/Medium, label/normal
 *   List Section(슬롯): fill/alternative, 라운드 radius/md, 최소 높이 40, 안쪽 여백 0.
 *     children이 슬롯이다(List Cell 등). 넣은 것끼리 사이에 Divider(가로)를 자동으로 넣는다(맨 위·아래 없음).
 *     넣은 것과 Divider는 모두 너비를 꽉 채운다(Fill). 슬롯이 자기 모양 밖을 잘라(clip) List Cell 인터랙션이 바깥으로 튀어나오지 않는다.
 */
type ListSectionProps = {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ListSection({ title, children, className }: ListSectionProps) {
  return (
    <section className={cn("flex w-full flex-col items-start gap-xs", className)}>
      {title && (
        <div className="flex items-center pl-2xs">
          <h3 className="typo-label-2-medium text-label-normal">{title}</h3>
        </div>
      )}
      {/* 슬롯: 패딩 0, 자식은 stretch로 Fill, overflow-clip으로 인터랙션을 라운드 안에 자른다 */}
      <div className="flex min-h-[var(--size-list-section-min-h)] w-full flex-col items-stretch overflow-clip rounded-md bg-fill-alternative">
        {Children.toArray(children).map((child, i) => (
          <Fragment key={i}>
            {i > 0 && <Divider />}
            {child}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
