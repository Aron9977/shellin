"use client";

import { Menu } from "./ui/Menu";
import { Popover, type PopoverAnchor } from "./ui/Popover";

/**
 * Task Menu (2026-12-04, Figma에 아직 없음 → PRD 6장 이름 사전)
 * 일정을 우클릭하면 그 자리에 뜨는 메뉴. Popover(판 없음) 안에 Menu(Normal, Search Tab 없음, 너비 최소 140).
 *   항목: 수정(Task Detail을 연다), 삭제(글자 status/negative, 확인 창을 거친다)
 *   ↑↓·Enter로 고르고 Esc·바깥 클릭으로 닫는다 (Menu, Popover)
 */
export type TaskMenuAction = "edit" | "delete";

type TaskMenuProps = {
  anchor: PopoverAnchor;
  /** 스크린리더용: 어느 일정의 메뉴인지 (일정 제목) */
  title?: string;
  onSelect?: (action: TaskMenuAction) => void;
  onClose?: () => void;
};

export function TaskMenu({ anchor, title, onSelect, onClose }: TaskMenuProps) {
  return (
    <Popover anchor={anchor} placement="below" surface={false} role="presentation" onClose={onClose}>
      <Menu
        searchTab={false}
        autoFocus
        ariaLabel={title ? `${title} 메뉴` : "일정 메뉴"}
        items={[
          { value: "edit", label: "수정", text: "수정" },
          { value: "delete", label: <span className="text-status-negative">삭제</span>, text: "삭제" },
        ]}
        onSelect={(value) => onSelect?.(value as TaskMenuAction)}
        onClose={onClose}
        // Popover가 위치를 잡으니 Menu 바깥 위아래 여백은 뺀다
        className="!w-[var(--size-menu-min-w)] !py-0"
      />
    </Popover>
  );
}
