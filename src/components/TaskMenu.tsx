"use client";

import { Menu } from "./ui/Menu";
import { Popover, type PopoverAnchor } from "./ui/Popover";

/**
 * Task Menu (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 일정을 우클릭하면 그 자리에 뜨는 메뉴. Popover(판 없음) 안에 Menu(Normal, Search Tab 없음, 너비 최소 140).
 *   항목: 수정(Task Detail을 연다), 삭제(글자 status/negative, 확인 창을 거친다)
 *   Actions(2026-12-14)로 보일 항목을 고른다. 기본은 수정·삭제.
 *     선택: 인박스 행의 메뉴. 인박스가 선택 모드(여러 일정을 골라 한 번에 삭제)로 바뀐다
 *     이동: GNB 현황 목록 행의 메뉴. 그 일정이 있는 인박스·투두리스트로 가서 일정을 Focused로 보여 준다
 *       ("이동"은 날짜를 옮기는 것으로 읽힐 수 있어 문구는 나중에 다시 정한다)
 *   ↑↓·Enter로 고르고 Esc·바깥 클릭으로 닫는다 (Menu, Popover)
 */
export type TaskMenuAction = "edit" | "select" | "reveal" | "delete";

const ITEMS: Record<TaskMenuAction, { value: TaskMenuAction; label: string; text?: string; negative?: boolean }> = {
  edit: { value: "edit", label: "수정", text: "수정" },
  select: { value: "select", label: "선택", text: "선택" },
  reveal: { value: "reveal", label: "이동", text: "이동" },
  delete: { value: "delete", label: "삭제", negative: true },
};

type TaskMenuProps = {
  anchor: PopoverAnchor;
  /** 스크린리더용: 어느 일정의 메뉴인지 (일정 제목) */
  title?: string;
  /** 보일 항목과 순서. 기본: 수정, 삭제 */
  actions?: readonly TaskMenuAction[];
  onSelect?: (action: TaskMenuAction) => void;
  onClose?: () => void;
};

export function TaskMenu({ anchor, title, actions = ["edit", "delete"], onSelect, onClose }: TaskMenuProps) {
  return (
    <Popover anchor={anchor} placement="below" surface={false} role="presentation" onClose={onClose}>
      <Menu
        searchTab={false}
        autoFocus
        ariaLabel={title ? `${title} 메뉴` : "일정 메뉴"}
        items={actions.map((action) => ITEMS[action])}
        onSelect={(value) => onSelect?.(value as TaskMenuAction)}
        onClose={onClose}
        // Popover가 위치를 잡으니 Menu 바깥 위아래 여백은 뺀다
        width="min"
        flush
      />
    </Popover>
  );
}
