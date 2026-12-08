"use client";

import { StatusToggle, type StatusToggleSize, type StatusToggleState } from "./StatusToggle";

/**
 * Checkbox (Checkbox Item의 리소스, 2026-12-08. 이전 이름 Check Box. Figma에 아직 없음 → 코드 먼저)
 * 완료·미완료 두 상태만 있는 글자 없는 네모 체크박스.
 * 구조: Checkbox > Status Toggle (Tight=True 고정). 쓰는 곳: Checkbox Item(글자 포함) 안,
 *   List Cell Leading Content(GNB 상태·카테고리 필터, 설정 > 카테고리 목록)
 * Status Toggle에서 State=In Progress만 뺀 것이다. 모양·크기·간격·인터랙션은 Status Toggle과 같다
 * (그대로 Status Toggle을 그린다).
 *   진행중이 있는 체크박스(일정 상태: Task Item 등) = Status Toggle
 *   완료·미완료만 있는 체크박스(Checkbox Item 안, 필터·카테고리 목록) = Checkbox
 * variant 속성: Size = Small | Medium, State = Unchecked | Checked, Disable = True | False
 * Tight는 없다: 상자는 늘 Status Toggle Tight=True 여백이고, 글자와의 간격(Tight)은 Checkbox Item이 정한다
 */
export type CheckboxState = Exclude<StatusToggleState, "in-progress">;
export type CheckboxSize = StatusToggleSize;

type CheckboxProps = Omit<Parameters<typeof StatusToggle>[0], "state" | "tight"> & {
  state?: CheckboxState;
};

export function Checkbox({ state = "unchecked", ...rest }: CheckboxProps) {
  return <StatusToggle state={state} {...rest} tight />;
}
