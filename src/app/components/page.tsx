"use client";

import { useRef, useState, type ReactNode } from "react";
import { ResourceCheckbox, type ResourceCheckboxState } from "@/components/ui/ResourceCheckbox";
import { Avatar } from "@/components/ui/Avatar";
import { Divider } from "@/components/ui/Divider";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { NumberButton } from "@/components/ui/NumberButton";
import { ScrollBar } from "@/components/ui/ScrollBar";
import { TextField } from "@/components/ui/TextField";
import type { IconName } from "@/components/ui/Icon";
import { IconButton, type IconButtonVariant } from "@/components/ui/IconButton";
import { ListCell } from "@/components/ui/ListCell";
import { ResourceButton } from "@/components/ui/ResourceButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SolidButton } from "@/components/ui/SolidButton";
import { TextButton } from "@/components/ui/TextButton";

/**
 * 공용 컴포넌트 모음
 * Figma Home 프레임에서 실제로 쓰는 공용 컴포넌트와 variant만 보여준다.
 * 상태 열(Default/Hover/Focused/Pressed)은 data-interaction으로 강제로 그린 것이다.
 */

const STATES = ["default", "hover", "focused", "pressed"] as const;
type InteractionState = (typeof STATES)[number];
const stateProps = (state: InteractionState) =>
  state === "default" ? {} : { "data-interaction": state };

function Component({
  name,
  figma,
  spec,
  children,
}: {
  name: string;
  figma: string;
  spec: string[];
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-sm">
      <header className="flex flex-col gap-3xs">
        <h2 className="typo-headline-medium text-label-strong">{name}</h2>
        <p className="typo-caption-1-tabular-regular text-label-assistive">Figma {figma}</p>
      </header>
      <div className="flex flex-col gap-md rounded-lg bg-background-normal p-xl">{children}</div>
      <ul className="flex flex-col gap-3xs">
        {spec.map((line) => (
          <li key={line} className="typo-caption-2-regular text-label-alternative">
            · {line}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 한 variant를 상태 4개로 나란히 */
function StateRow({ label, render }: { label: string; render: (s: InteractionState) => ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] items-center gap-md">
      <span className="typo-label-2-medium text-label-neutral">{label}</span>
      {STATES.map((s) => (
        <div key={s} className="flex items-center">
          {render(s)}
        </div>
      ))}
    </div>
  );
}

function StateHeader() {
  return (
    <div className="grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] gap-md">
      <span />
      {STATES.map((s) => (
        <span key={s} className="typo-caption-1-tabular-medium text-label-assistive">
          {s[0].toUpperCase() + s.slice(1)}
        </span>
      ))}
    </div>
  );
}

const ICON_BUTTONS: { variant: IconButtonVariant; figma: string; icon: IconName }[] = [
  { variant: "floated", figma: "Variant=Floated", icon: "arrow-up" },
  { variant: "primary", figma: "Variant=Primary", icon: "calendar" },
  { variant: "secondary", figma: "Variant=Secondary", icon: "arrows-left" },
  { variant: "tertiary", figma: "Variant=Tertiary", icon: "calendar" },
  { variant: "assistive", figma: "Variant=Assistive", icon: "drawer" },
];

const NEXT: Record<ResourceCheckboxState, ResourceCheckboxState> = {
  unchecked: "in-progress",
  "in-progress": "checked",
  checked: "unchecked",
};

/** Scroll Bar 확인용: 내용이 두 배인 상자. 스크롤하면 막대가 보인다 */
function ScrollBarDemo() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="relative h-[calc(var(--layout-hour-height)*3)] w-today overflow-clip rounded-lg bg-background-elevated">
      <div ref={ref} className="h-full overflow-y-auto [scrollbar-width:none]">
        <div className="flex h-[calc(var(--layout-hour-height)*6)] flex-col justify-between p-md">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="typo-label-1-regular text-label-alternative">
              {i + 1}번째 줄
            </span>
          ))}
        </div>
      </div>
      <ScrollBar target={ref} />
    </div>
  );
}

export default function ComponentsPage() {
  const [tab, setTab] = useState<"control" | "inbox">("inbox");
  const [rowState, setRowState] = useState<ResourceCheckboxState>("unchecked");
  const [favorite, setFavorite] = useState(true);
  const [query, setQuery] = useState("");

  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-5xl p-2xl">
      <header className="flex flex-col gap-2xs">
        <h1 className="typo-headline-medium text-label-strong">공용 컴포넌트</h1>
        <p className="typo-label-2-regular text-label-alternative">
          Figma Home 프레임에서 쓰는 공용 컴포넌트와 variant만 · 토큰: 시맨틱 컬러, scale, typography
        </p>
      </header>

      <Component
        name="Icon Button"
        figma="Icon Button (7:13410) · Disable=False"
        spec={[
          "Assistive 18×18, 아이콘 label/neutral, 인터랙션 32 원 label/neutral",
          "Tertiary 20×20, 아이콘 label/normal, 인터랙션 32 원 label/neutral",
          "Secondary 32×32, 테두리 line/neutral, radius/lg, 아이콘 16 label/neutral, 인터랙션 radius/sm",
          "Floated 32×32 원, primary/normal, 아이콘 16 static/white, 그림자 3겹, 인터랙션 48",
        ]}
      >
        <StateHeader />
        {ICON_BUTTONS.map(({ variant, figma, icon }) => (
          <StateRow
            key={variant}
            label={figma}
            render={(s) => <IconButton variant={variant} label={figma} icon={icon} {...stateProps(s)} />}
          />
        ))}
      </Component>

      <Component
        name="Solid Button"
        figma="Solid Button (7:14245) · Variant=Assistive, Size=Small"
        spec={[
          "높이 32, 좌우 space/sm, radius/lg, 테두리 line/neutral, 배경 흐림 64",
          "글자 Label 2/Medium label/neutral · Disable=True면 label/disable",
        ]}
      >
        <StateHeader />
        <StateRow label="Disable=False" render={(s) => <SolidButton {...stateProps(s)}>오늘</SolidButton>} />
        <StateRow label="Disable=True" render={() => <SolidButton disable>오늘</SolidButton>} />
      </Component>

      <Component
        name="Text Button"
        figma="Text Button (7:16087) · Variant=Tertiary, Disable=False"
        spec={["높이 24, 위아래 space/3xs, 간격 5, radius/md", "글자 Label 1/Bold label/neutral, 아이콘 14"]}
      >
        <StateHeader />
        <StateRow
          label="Variant=Tertiary"
          render={(s) => (
            <TextButton trailingIcon="plus-fill" iconClassName="opacity-[var(--opacity-52)]" {...stateProps(s)}>
              업무
            </TextButton>
          )}
        />
      </Component>

      <Component
        name="Resource/Check box"
        figma="Resource/Check box (7:25112) · Size=Small, Tight=True, Disable=False"
        spec={[
          "16×20, 상자 16 radius/sm",
          "Unchecked 테두리 1.5 line/normal · Checked primary/normal(카테고리 색) · In Progress primary/normal 52%",
          "인터랙션 28 원, 50% 가중치",
        ]}
      >
        <StateHeader />
        {(["unchecked", "checked", "in-progress"] as const).map((state) => (
          <StateRow
            key={state}
            label={`State=${state === "in-progress" ? "In Progress" : state[0].toUpperCase() + state.slice(1)}`}
            render={(s) => <ResourceCheckbox label={state} state={state} {...stateProps(s)} />}
          />
        ))}
      </Component>

      <Component
        name="List Cell"
        figma="List Cell (7:20369) · Vertical Padding=4px, Vertical Align=Top"
        spec={[
          "안쪽 space/2xs·space/xs, 앞 콘텐츠와 간격 6, 제목 Label 1/Medium, 보조 문구 Caption 1/Tabular - Regular",
          "인터랙션 Interaction/Light (75% 가중치), 셀 전체, radius/md",
        ]}
      >
        <div className="flex w-today flex-col">
          <ListCell
            label="서비스 홈 화면 시안 정리"
            caption="09:30–11:00 · 홈 시안 2종 정리"
            leadingContent={
              <ResourceCheckbox
                label="상태 바꾸기"
                state={rowState}
                color="var(--denotives-violet)"
                onClick={() => setRowState(NEXT[rowState])}
              />
            }
            labelClassName={
              rowState === "checked" ? "typo-label-1-regular text-label-alternative line-through" : undefined
            }
          />
          {(["hover", "focused", "pressed"] as const).map((s) => (
            <ListCell
              key={s}
              label={`Interaction=${s[0].toUpperCase() + s.slice(1)}`}
              leadingContent={<ResourceCheckbox label="상태" state="unchecked" />}
              data-interaction={s}
            />
          ))}
        </div>
      </Component>

      <Component
        name="Segmented Control"
        figma="Segmented Control (21:48484) · Variant=Solid, Size=Small"
        spec={[
          "높이 28, 안쪽 space/3xs, radius 10, 배경 fill/normal",
          "선택: background/elevated + 그림자, 글자 label/normal · 선택 안 됨: 글자 label/alternative 88%",
          "글자 Label 2/Medium",
        ]}
      >
        <SegmentedControl
          className="w-[calc(var(--size-control-md)*4-var(--space-2xs))]"
          ariaLabel="패널 전환"
          value={tab}
          onChange={setTab}
        >
          <ResourceButton value="control" label="컨트롤" />
          <ResourceButton value="inbox" label="인박스" />
        </SegmentedControl>
      </Component>

      <Component
        name="Divider"
        figma="Divider/Divider (21:48395) · Variant=Normal"
        spec={["Vertical=False: 1px line/alternative", "Vertical=True: 1px line/normal"]}
      >
        <div className="flex h-control-xl items-center gap-xl">
          <div className="flex w-today flex-col gap-2xs">
            <span className="typo-caption-1-tabular-regular text-label-assistive">Vertical=False</span>
            <Divider />
          </div>
          <div className="flex h-full items-center gap-xs">
            <span className="typo-caption-1-tabular-regular text-label-assistive">Vertical=True</span>
            <Divider vertical />
          </div>
        </div>
      </Component>

      <Component
        name="Favorite Button"
        figma="Favorite Button (42:77505) · Size=Small"
        spec={["Icon Button(Assistive) + 별 18", "Active=True: Star_Fill denotives/yellow · Active=False: Star label/alternative"]}
      >
        <StateHeader />
        <StateRow label="Active=True" render={(s) => <FavoriteButton active {...stateProps(s)} />} />
        <StateRow label="Active=False" render={(s) => <FavoriteButton {...stateProps(s)} />} />
        <div className="flex items-center gap-xs">
          <FavoriteButton active={favorite} onActiveChange={setFavorite} />
          <span className="typo-caption-1-tabular-regular text-label-assistive">눌러서 바꾸기</span>
        </div>
      </Component>

      <Component
        name="TextField"
        figma="TextField (21:43878) · Variant=Truncate, Size=32px, Error=False, Disable=False"
        spec={[
          "테두리 line/neutral, radius/md, 안쪽 space/2xs·space/xs·space/sm, 간격 space/xs",
          "앞 아이콘 16 label/alternative · 글자 Label 1/Regular · 안내 문구 label/assistive",
        ]}
      >
        <div className="w-today">
          <TextField
            label="일정 검색"
            placeholder="일정을 검색하세요"
            leadingIcon="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </Component>

      <Component
        name="Avatar"
        figma="Avatar (4:188) · Size=Medium"
        spec={["32×32 원, 사진이 없으면 배경 fill/normal + 사람 모양 label/assistive"]}
      >
        <Avatar />
      </Component>

      <Component
        name="Number Button"
        figma="Number Button (7:24372, 이전 Number Badge)"
        spec={[
          "배경 fill/normal, radius/md, 글자 Caption 1/Tabular - Regular label/alternative, 안쪽 space/3xs",
          "Day Label 안에서는 배경을 숨긴다 (Home 인스턴스)",
        ]}
      >
        <div className="flex items-center gap-md">
          <NumberButton active selected={false}>26</NumberButton>
          <NumberButton selected={false}>오늘</NumberButton>
        </div>
      </Component>

      <Component
        name="Scroll Bar"
        figma="Scroll Bar (24:51608) · Size=Small"
        spec={[
          "너비 9(안쪽 3), 막대 3, radius/full, fill/strong, 배경 흐림 64, 보일 때 61%",
          "막대 길이·위치는 스크롤 요소(target)로 계산. 상자를 스크롤하는 동안만 보인다",
        ]}
      >
        <ScrollBarDemo />
      </Component>
    </main>
  );
}
