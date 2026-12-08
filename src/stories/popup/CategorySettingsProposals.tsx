"use client";

import { useRef, useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { Divider } from "@/components/ui/Divider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { ListCell } from "@/components/ui/ListCell";
import { ListSection } from "@/components/ui/ListSection";
import { Menu } from "@/components/ui/Menu";
import { elementAnchor, Popover, type PopoverAnchor } from "@/components/ui/Popover";
import { TextField } from "@/components/ui/TextField";
import type { Category } from "@/data/sample";
import { cn } from "@/lib/cn";
import { useTaskStore } from "@/lib/task-store";
import { CATEGORY_COLORS } from "@/lib/tasks";

/**
 * 설정 > 카테고리 디자인 시안 A·B·C — Storybook 비교용 (2026-12-06)
 * 실제 CategorySettings(src/app/settings/SettingsSections.tsx)·스토리는 건드리지 않는다. props 없음(지금과 같다).
 * 동작은 지금과 같다: 추가(새 카테고리 → 바로 이름 고치기), 이름 바꾸기(Enter·바깥 저장, Esc 취소, 빈 이름·같은 이름 Toast),
 *   색(Color Picker), 삭제(확인 창 → 일정이 있으면 '기본'으로 옮기기 / 일정도 모두 삭제). 저장은 categories(lib/task-store)
 * 사용자가 정한 것: "카테고리 추가"는 목록 위 왼쪽 (2026-12-05)
 * 공통으로 고친 것
 *   - 너비: 다른 설정 항목(화면 440, 일정 400)처럼 --layout-setting-display-width(440). 지금은 패널 끝까지 늘어나 이름과 버튼이 멀다
 *   - 왼쪽 체크박스 → 색 견본 버튼: 설정의 체크박스는 눌러도 아무 일이 없다(필터는 GNB 컨트롤 탭). 색은 이 화면에서 바꾸는 값이라 앞에 둔다
 *   - 줄의 버튼은 보이는 모양 32, 누르는 영역 --size-control-xl(48)
 */

/* ───────────── 공통: 카테고리 고치기 (지금 CategorySettings와 같은 규칙) ───────────── */
function useCategoryEditor() {
  const { tasks, categories, addCategory, updateCategory, deleteCategory, notify } = useTaskStore();
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [colorFor, setColorFor] = useState<{ id: string; anchor: PopoverAnchor } | null>(null);
  const [menuFor, setMenuFor] = useState<{ id: string; anchor: PopoverAnchor } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteStep, setDeleteStep] = useState<"confirm" | "tasks">("confirm");
  const countOf = (id: string) => tasks.filter((t) => t.categoryId === id).length;
  const deleting = categories.find((c) => c.id === deletingId);
  const deletingCount = deleting ? countOf(deleting.id) : 0;
  const closeDelete = () => {
    setDeletingId(null);
    setDeleteStep("confirm");
  };
  const add = () => {
    const names = new Set(categories.map((c) => c.name));
    let name = "새 카테고리";
    for (let n = 2; names.has(name); n++) name = `새 카테고리 ${n}`;
    const used = new Set(categories.map((c) => c.color));
    const color = CATEGORY_COLORS.find((c) => !used.has(c)) ?? CATEGORY_COLORS[categories.length % CATEGORY_COLORS.length];
    setRenamingId(addCategory(name, color).id);
  };
  const rename = (id: string, value: string) => {
    setRenamingId(null);
    const name = value.trim();
    const current = categories.find((c) => c.id === id);
    if (!current || name === current.name) return;
    if (!name) return notify("카테고리 이름을 입력해 주세요.");
    if (categories.some((c) => c.id !== id && c.name === name)) return notify("같은 이름의 카테고리가 있어요.");
    updateCategory(id, { name });
  };
  const overlays = (
    <>
      {colorFor && (
        <Popover anchor={colorFor.anchor} placement="below" onClose={() => setColorFor(null)} ariaLabel="색 고르기">
          <div className="p-sm">
            <ColorPicker
              value={categories.find((c) => c.id === colorFor.id)?.color}
              onChange={(color) => {
                updateCategory(colorFor.id, { color });
                setColorFor(null);
              }}
            />
          </div>
        </Popover>
      )}
      {menuFor && (
        <Popover anchor={menuFor.anchor} placement="below" onClose={() => setMenuFor(null)} ariaLabel="더보기" surface={false}>
          <Menu
            searchTab={false}
            autoFocus
            ariaLabel="더보기"
            items={[
              { value: "rename", label: "이름 바꾸기" },
              { value: "color", label: "색 바꾸기" },
              { value: "delete", label: <span className="text-status-negative">삭제</span>, text: "삭제" },
            ]}
            onClose={() => setMenuFor(null)}
            onSelect={(action) => {
              const { id, anchor } = menuFor;
              setMenuFor(null);
              if (action === "rename") setRenamingId(id);
              // 색 바꾸기: 메뉴를 연 자리 아래에 Color Picker
              if (action === "color") setColorFor({ id, anchor });
              if (action === "delete") setDeletingId(id);
            }}
            className="!w-[var(--size-menu-min-w)]"
          />
        </Popover>
      )}
      {deleting && deleteStep === "confirm" && (
        <Alert
          modal
          variant="double-action"
          negative
          title={`'${deleting.name}' 카테고리를 삭제할까요?`}
          description={deletingCount > 0 ? `이 카테고리에 일정 ${deletingCount}개가 있어요.` : undefined}
          subAction="취소"
          mainAction="삭제"
          onSubAction={closeDelete}
          onMainAction={() => {
            if (deletingCount === 0) {
              deleteCategory(deleting.id);
              closeDelete();
            } else setDeleteStep("tasks");
          }}
          onClose={closeDelete}
        />
      )}
      {deleting && deleteStep === "tasks" && (
        <Alert
          modal
          variant="double-action"
          vertical
          negative
          title={`일정 ${deletingCount}개를 어떻게 할까요?`}
          description={`'${deleting.name}' 카테고리의 일정을 '기본'으로 옮기거나 함께 삭제할 수 있어요. 삭제한 일정은 되돌릴 수 없어요.`}
          subAction="'기본'으로 옮기기"
          mainAction="일정도 모두 삭제"
          onSubAction={() => {
            deleteCategory(deleting.id);
            closeDelete();
          }}
          onMainAction={() => {
            deleteCategory(deleting.id, { withTasks: true });
            closeDelete();
          }}
          onClose={closeDelete}
        />
      )}
    </>
  );
  return { categories, countOf, add, rename, renamingId, setRenamingId, colorFor, setColorFor, menuFor, setMenuFor, setDeletingId, updateCategory, overlays };
}
type Editor = ReturnType<typeof useCategoryEditor>;

/** 누르는 영역 48(--size-control-xl), 보이는 모양·인터랙션 32 원 */
const HIT_ICON =
  "interaction flex size-control-xl shrink-0 items-center justify-center rounded-full [--interaction-inset:var(--space-xs)] text-label-neutral";

function ColorSwatchButton({ category, editor, className }: { category: Category; editor: Editor; className?: string }) {
  return (
    <button
      type="button"
      aria-label={`${category.name} 색 바꾸기`}
      aria-haspopup="dialog"
      aria-expanded={editor.colorFor?.id === category.id}
      onClick={(e) => {
        const anchor = elementAnchor(e.currentTarget);
        editor.setColorFor((v) => (v?.id === category.id ? null : { id: category.id, anchor }));
      }}
      className={cn(HIT_ICON, className)}
    >
      <span aria-hidden className="size-icon-sm rounded-full" style={{ backgroundColor: `var(--${category.color})` }} />
    </button>
  );
}

function RowIconButton({ icon, label, onClick, expanded, className }: { icon: IconName; label: string; onClick: (el: HTMLElement) => void; expanded?: boolean; className?: string }) {
  return (
    <button type="button" aria-label={label} aria-haspopup={expanded === undefined ? undefined : "menu"} aria-expanded={expanded} onClick={(e) => onClick(e.currentTarget)} className={cn(HIT_ICON, className)}>
      <Icon name={icon} size={16} />
    </button>
  );
}

function MoreButton({ category, editor }: { category: Category; editor: Editor }) {
  return (
    <RowIconButton
      icon="dot-horizontal"
      label={`${category.name} 더보기`}
      expanded={editor.menuFor?.id === category.id}
      onClick={(el) => editor.setMenuFor((v) => (v?.id === category.id ? null : { id: category.id, anchor: elementAnchor(el) }))}
    />
  );
}

/** 카테고리 추가: Text Button 모양(+ 아이콘 14, Label 2/Medium label/neutral), 누르는 영역 48 */
function AddButton({ editor, className }: { editor: Editor; className?: string }) {
  return (
    <button
      type="button"
      onClick={editor.add}
      className={cn(
        "interaction flex h-control-xl items-center gap-2xs self-start px-xs typo-label-2-medium text-label-neutral [--interaction-inset:var(--space-xs)_0] [--interaction-radius:var(--radius-md)]",
        className,
      )}
    >
      <Icon name="plus" size={14} />
      카테고리 추가
    </button>
  );
}

/** 이름: 평소 글자, 고치는 중이면 TextField(32px) */
function NameOrField({ category, editor, className, onStartRename }: { category: Category; editor: Editor; className?: string; onStartRename?: boolean }) {
  if (editor.renamingId === category.id) return <RenameInput category={category} editor={editor} />;
  return onStartRename ? (
    <button type="button" onClick={() => editor.setRenamingId(category.id)} className={cn("min-w-0 truncate text-left", className)} title="눌러서 이름 바꾸기">
      {category.name}
    </button>
  ) : (
    <span className={cn("min-w-0 truncate", className)}>{category.name}</span>
  );
}

/** 이름 고치기: Enter·바깥 클릭 저장, Esc 취소 (지금 RenameField와 같다) */
function RenameInput({ category, editor }: { category: Category; editor: Editor }) {
  const [value, setValue] = useState(category.name);
  const finished = useRef(false);
  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    if (save) editor.rename(category.id, value);
    else editor.setRenamingId(null);
  };
  return (
    <div className="min-w-0 flex-1">
      <TextField
        ariaLabel="카테고리 이름"
        autoFocus
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) finish(true);
          if (e.key === "Escape") finish(false);
        }}
      />
    </div>
  );
}

/** 설정 항목 폭: 화면 설정과 같은 440 + 좌우 space/xs (지금 설정 화면의 Rows와 같은 계산) */
function Page({ children, top = true }: { children: ReactNode; top?: boolean }) {
  return <div className={cn("flex w-[calc(var(--layout-setting-display-width)+var(--space-xs)*2)] max-w-full flex-col", top && "pt-xs")}>{children}</div>;
}

/* ───────────── 시안 A: 정돈 — 지금 줄 구성 유지, 폭·앞 요소·버튼만 ───────────── */
/**
 *   폭 440. 위 왼쪽 "카테고리 추가". 줄: [색 견본 버튼] 이름(Body 2/Regular label/normal) …… [더보기]
 *   줄 높이 48(누르는 영역), 줄 사이 없음. 구분선 없음(지금 설정 화면과 같다)
 *   (2026-12-06 수정) 위 여백 space/xs를 없애고, 색 칩을 왼쪽으로 붙여 + 아이콘과 같은 선에. 색 칩-이름 사이도 줄였다
 */
export function CategorySettingsProposalA() {
  const editor = useCategoryEditor();
  return (
    <Page top={false}>
      {/* 누르는 영역(48)의 위쪽 space/xs를 패널 여백 쪽으로 겹쳐 올려, 보이는 글자가 패널 제목에 더 가깝게 */}
      <AddButton editor={editor} className="-mt-xs" />
      {editor.categories.map((category) => (
        <div key={category.id} className="flex items-center rounded-md">
          {/* 누르는 영역(48)은 그대로, 왼쪽 space/xs를 바깥으로 빼서 색 칩이 "카테고리 추가"의 + 와 같은 선에 온다 */}
          <ColorSwatchButton category={category} editor={editor} className="-ml-xs" />
          <div className="flex min-w-0 flex-1 items-center">
            <NameOrField category={category} editor={editor} className="typo-body-2-regular text-label-normal" />
          </div>
          <MoreButton category={category} editor={editor} />
        </div>
      ))}
      {editor.overlays}
    </Page>
  );
}

/* ───────────── 시안 B: 목록 상자 — List Section 안에 List Cell과 Divider, 줄마다 일정 수 (GitHub·Linear·Todoist) ───────────── */
/**
 *   폭 440. 위 왼쪽 "카테고리 추가"(위 여백 줄임, A와 같다) → List Section(제목 없음, fill/alternative, radius/md)
 *   줄 = 디자인 시스템 List Cell (Vertical Align=Center). 누르는 영역·호버·눌림은 List Cell 그대로 (셀 전체, radius/md, Interaction/Light)
 *     Leading: 색 칩 size-icon-sm / 제목: 이름 (Label 1/Medium label/normal) / 보조 문구: "일정 n개" (Caption 1/Tabular - Regular)
 *     Trailing: Icon Button Assistive(더보기 dot-horizontal) → Menu(Normal): 이름 바꾸기 / 색 바꾸기 / 삭제(status/negative)
 *     줄을 눌러도 같은 메뉴가 더보기 버튼 아래에 열린다
 *   줄 사이 Divider (List Section 규칙: 맨 위·아래 없음)
 *   (2026-12-06 피드백) 제목 "카테고리 n개" 삭제, 위 여백 줄임, 줄을 List Cell로, 메뉴에 색 바꾸기 추가
 */
export function CategorySettingsProposalB() {
  const editor = useCategoryEditor();
  const openMenu = (id: string, el: Element) => editor.setMenuFor((v) => (v?.id === id ? null : { id, anchor: elementAnchor(el) }));
  return (
    <Page top={false}>
      <AddButton editor={editor} className="-mt-xs" />
      <ListSection>
        {editor.categories.map((category, i) => {
          const renaming = editor.renamingId === category.id;
          return (
            <div key={category.id} className="flex w-full flex-col">
              {i > 0 && <Divider />}
              {renaming ? (
                // 이름 고치는 중: List Cell 제목 자리(<p>)에는 입력을 넣을 수 없어 같은 안쪽 여백(space/xs × space/2xs)의 줄로 바꾼다
                <div className="flex w-full items-center gap-xs px-xs py-2xs">
                  <span aria-hidden className="size-icon-sm shrink-0 rounded-full" style={{ backgroundColor: `var(--${category.color})` }} />
                  <RenameInput category={category} editor={editor} />
                </div>
              ) : (
                <ListCell
                  verticalAlign="center"
                  onClick={(e) => {
                    const more = e.currentTarget.querySelector('button[aria-haspopup="menu"]');
                    if (more && !more.contains(e.target as Node)) openMenu(category.id, more);
                  }}
                  className="cursor-pointer"
                  leadingContent={<span aria-hidden className="size-icon-sm rounded-full" style={{ backgroundColor: `var(--${category.color})` }} />}
                  label={category.name}
                  caption={`일정 ${editor.countOf(category.id)}개`}
                  trailingContent={
                    <IconButton
                      variant="assistive"
                      icon="dot-horizontal"
                      ariaLabel={`${category.name} 더보기`}
                      aria-haspopup="menu"
                      aria-expanded={editor.menuFor?.id === category.id}
                      onClick={(e) => openMenu(category.id, e.currentTarget)}
                    />
                  }
                />
              )}
            </div>
          );
        })}
      </ListSection>
      {editor.overlays}
    </Page>
  );
}

/* ───────────── 시안 C: 바로 고치기 — 메뉴 없이 줄에서 바로 (Notion 옵션·Apple 미리알림 정보) ───────────── */
/**
 *   폭 440. 위 왼쪽 "카테고리 추가". 줄: [색 견본] 이름(누르면 바로 TextField) …… [이름 바꾸기] [삭제] (글자 버튼)
 *   색은 줄 아래에 펼치지 않고, 이름 왼쪽 색 견본을 누르면 Color Picker (A·B와 같다)
 *   더보기 메뉴를 없애 두 번 누르던 것을 한 번에. 삭제는 그대로 확인 창을 거친다
 *   줄 사이 hairline(line/alternative)로 목록이 한 덩어리로 읽히게
 *   줄 버튼은 평소 label/alternative(이름보다 약하게), 줄에 올리면 label/neutral(삭제는 빨강). 숨기지는 않는다(찾기 쉽게)
 */
/**
 * C 줄 버튼: Text Button(Assistive) 모양 — Label 2/Medium. 설정 > 계정의 로그아웃·계정 삭제와 같은 종류
 * 평소 label/alternative(이름보다 약하게), 줄에 올리거나 포커스면 label/neutral, 삭제는 status/negative
 * 누르는 영역 높이 48
 */
function RowTextButton({ label, onClick, negative, children }: { label: string; onClick: () => void; negative?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "interaction flex h-control-xl shrink-0 items-center px-xs typo-label-2-medium whitespace-nowrap text-label-alternative [--interaction-inset:var(--space-sm)_0] [--interaction-radius:var(--radius-md)] focus-visible:text-label-neutral",
        negative ? "group-hover:text-status-negative" : "group-hover:text-label-neutral",
      )}
    >
      {children}
    </button>
  );
}

export function CategorySettingsProposalC() {
  const editor = useCategoryEditor();
  return (
    <Page>
      <AddButton editor={editor} />
      <div className="flex flex-col border-t border-line-alternative">
        {editor.categories.map((category) => (
          <div key={category.id} className="group flex items-center gap-2xs border-b border-line-alternative px-2xs">
            <ColorSwatchButton category={category} editor={editor} />
            <div className="flex min-w-0 flex-1 items-center">
              <NameOrField category={category} editor={editor} onStartRename className="typo-body-2-regular text-label-normal" />
            </div>
            <RowTextButton label={`${category.name} 이름 바꾸기`} onClick={() => editor.setRenamingId(category.id)}>
              이름 바꾸기
            </RowTextButton>
            <RowTextButton label={`${category.name} 삭제`} onClick={() => editor.setDeletingId(category.id)} negative>
              삭제
            </RowTextButton>
          </div>
        ))}
      </div>
      {editor.overlays}
    </Page>
  );
}
