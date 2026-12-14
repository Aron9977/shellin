import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/**
 * Empty View (2026-12-14 결정. Figma에 아직 없음 → 코드 먼저, 디자이너가 Figma에 같은 컴포넌트를 추가할 예정)
 * 패널 안의 상태 표시: 일정 없음, 검색 결과 없음, 불러오기·네트워크 오류.
 * variant 속성: Variant = Empty | No Result | Error (기본 아이콘만 바뀐다)
 * 컴포넌트 속성: Icon, Title, Description, Action
 *
 *   <EmptyView
 *     variant="error"
 *     title="일정을 불러오지 못했어요"
 *     description="네트워크를 확인하고 다시 시도해 주세요."
 *     action={<TextButton onClick={retry}>다시 시도</TextButton>}
 *   />
 *
 * 구조 → 코드 (가운데 정렬 세로 묶음, 좌우 space/md)
 *   Empty View > Content(Icon + Text) + Action        Content와 Action 사이 space/sm
 *     Icon: 24, label/assistive                       Icon과 Text 사이 space/xs
 *     Text > Title + Description                      Title과 Description 사이 space/2xs
 *       Title: Label 1/Bold, label/alternative        (지금 앱의 빈 상태 문구와 같은 스타일: 인박스·투데이 "일정이 없어요")
 *       Description: Label 2/Regular, label/assistive
 *     Action: Text Button·Solid Button을 넣는 자리 (예: "다시 시도")
 *   기본 아이콘 (src/icons에 등록된 것만): Empty = calendar, No Result = search, Error = 없음(맞는 아이콘이 아직 없다)
 *     icon에 이름을 주면 그 아이콘, false를 주면 아이콘 없음
 *   바깥 높이·위치는 쓰는 곳이 정한다 (컴포넌트는 내용 크기). 예: 패널 가운데면 쓰는 곳이 flex로 가운데에 놓는다
 *   role="status": 스크린리더가 상태가 바뀐 것을 읽는다
 */
export type EmptyViewVariant = "empty" | "no-result" | "error";

type EmptyViewProps = {
  variant?: EmptyViewVariant;
  /** 등록된 아이콘 이름. 주지 않으면 Variant의 기본 아이콘, false면 아이콘 없음 */
  icon?: IconName | false;
  title: ReactNode;
  description?: ReactNode;
  /** Text Button·Solid Button을 넣는 자리 */
  action?: ReactNode;
  /** 놓는 자리의 바깥 여백·위치만 */
  className?: string;
};

/** Variant별 기본 아이콘. Error는 맞는 아이콘이 등록돼 있지 않아 없다 */
const DEFAULT_ICON: Record<EmptyViewVariant, IconName | undefined> = {
  empty: "calendar",
  "no-result": "search",
  error: undefined,
};

export function EmptyView({ variant = "empty", icon, title, description, action, className }: EmptyViewProps) {
  const iconName = icon === false ? undefined : (icon ?? DEFAULT_ICON[variant]);
  return (
    <div role="status" className={cn("flex flex-col items-center gap-sm px-md text-center", className)}>
      {/* Content */}
      <div className="flex flex-col items-center gap-xs">
        {iconName && <Icon name={iconName} size={24} className="text-label-assistive" />}
        {/* Text */}
        <div className="flex flex-col items-center gap-2xs">
          <p className="typo-label-1-bold text-label-alternative">{title}</p>
          {description && <p className="typo-label-2-regular text-label-assistive">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
