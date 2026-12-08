import { useState, type ComponentType } from "react";
import { SolidButton } from "@/components/ui/SolidButton";
import { iconNames } from "@/icons";
import type { PopupProps } from "./PopupProposals";

/** 시안 스토리 공통: 컨트롤 이름·값은 Alert(Figma variant)와 같다 */
export const popupArgTypes = {
  variant: {
    name: "Variant",
    options: ["single-action", "double-action"],
    control: { type: "radio", labels: { "single-action": "Single Action", "double-action": "Double Action" } },
  },
  negative: { name: "Negative", control: "boolean" },
  vertical: { name: "Vertical", control: "boolean" },
  title: { name: "Title", control: "text" },
  description: { name: "Description", control: "text" },
  leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
  subAction: { name: "Sub Action", control: "text" },
  mainAction: { name: "Main Action", control: "text" },
  modal: { table: { disable: true } },
  onClose: { table: { disable: true } },
  onSubAction: { table: { disable: true } },
  onMainAction: { table: { disable: true } },
} as const;

/** 실제로 쓰는 문구 (설정 > 카테고리 삭제) */
export const popupArgs: PopupProps = {
  variant: "double-action",
  negative: true,
  vertical: false,
  title: "카테고리를 삭제할까요?",
  description: "이 카테고리의 일정은 '기본'으로 옮겨집니다.",
  subAction: "취소",
  mainAction: "삭제",
};

/** Variant × Negative × Vertical 6개 조합 (Alert 스토리와 같은 순서) */
export const VARIANTS: { name: string; args: Partial<PopupProps> }[] = [
  { name: "Variant=Single Action, Negative=False, Vertical=False", args: { variant: "single-action", negative: false, title: "저장했어요", description: "설정이 바로 반영됩니다.", subAction: "확인" } },
  { name: "Variant=Single Action, Negative=True, Vertical=False", args: { variant: "single-action", negative: true, title: "저장하지 못했어요", description: "네트워크를 확인하고 다시 시도해 주세요.", subAction: "확인" } },
  { name: "Variant=Double Action, Negative=False, Vertical=False", args: { variant: "double-action", negative: false, title: "로그아웃할까요?", description: "다시 로그인하면 일정을 그대로 볼 수 있어요.", subAction: "취소", mainAction: "로그아웃" } },
  { name: "Variant=Double Action, Negative=True, Vertical=False", args: { variant: "double-action", negative: true } },
  { name: "Variant=Double Action, Negative=False, Vertical=True", args: { variant: "double-action", negative: false, vertical: true, title: "일정 3개를 어떻게 할까요?", description: "카테고리를 지우기 전에 남은 일정을 정해 주세요.", subAction: "취소", mainAction: "'기본'으로 옮기기" } },
  { name: "Variant=Double Action, Negative=True, Vertical=True", args: { variant: "double-action", negative: true, vertical: true, title: "일정 3개를 어떻게 할까요?", description: "카테고리를 지우기 전에 남은 일정을 정해 주세요.", subAction: "취소", mainAction: "일정도 모두 삭제" } },
];

/** 6개 조합을 한 화면에 (채점·비교용) */
export function Gallery({ Popup, base }: { Popup: ComponentType<PopupProps>; base: PopupProps }) {
  return (
    <div className="grid grid-cols-3 items-start gap-2xl">
      {VARIANTS.map((v) => (
        <div key={v.name} className="flex flex-col gap-xs">
          <span className="typo-caption-1-regular text-label-alternative">{v.name}</span>
          <Popup {...base} {...v.args} />
        </div>
      ))}
    </div>
  );
}

/** 실제 쓰는 모습: 버튼을 누르면 화면을 덮는 창 (처음부터 열어 둔다) */
export function ModalDemo({ Popup, args }: { Popup: ComponentType<PopupProps>; args: PopupProps }) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <SolidButton onClick={() => setOpen(true)}>삭제</SolidButton>
      {open && <Popup {...args} modal onClose={() => setOpen(false)} onSubAction={() => setOpen(false)} onMainAction={() => setOpen(false)} />}
    </div>
  );
}
