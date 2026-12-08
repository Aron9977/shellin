import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentType } from "react";
import { Alert } from "@/components/ui/Alert";
import { PopupProposalA, PopupProposalB, PopupProposalC, type PopupProps } from "./PopupProposals";
import { popupArgs, VARIANTS } from "./shared";

/** 실제처럼 overlay/dimmer 위에 놓는다. 지금 Alert와 시안 A·B·C를 같은 문구로 나란히 (채점용). 위: 카테고리 삭제(Double, Negative), 아래: Vertical */
function Compare() {
  const columns: [string, ComponentType<PopupProps>][] = [
    ["지금 (Alert)", Alert],
    ["시안 A · 정돈", PopupProposalA],
    ["시안 B · 카드 버튼", PopupProposalB],
    ["시안 C · 데스크톱 다이얼로그", PopupProposalC],
  ];
  const rows: Partial<PopupProps>[] = [{}, VARIANTS[2].args, VARIANTS[5].args, VARIANTS[0].args];
  return (
    <div className="grid grid-cols-4 items-start gap-x-2xl gap-y-xl rounded-lg bg-overlay-dimmer p-xl">
      {columns.map(([label]) => (
        <span key={label} className="typo-label-1-medium text-label-alternative">
          {label}
        </span>
      ))}
      {rows.flatMap((row, i) =>
        columns.map(([label, Popup]) => (
          <div key={`${i}-${label}`} className="flex justify-start">
            <Popup {...popupArgs} {...row} />
          </div>
        )),
      )}
    </div>
  );
}

const meta = { title: "Screens/Proposals/Alert/Compare", component: Compare } satisfies Meta<typeof Compare>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SideBySide: Story = { name: "지금 vs 시안 A·B·C" };
