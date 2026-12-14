import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { EmptyView, type EmptyViewVariant } from "./EmptyView";
import { SolidButton } from "./SolidButton";
import { TextButton } from "./TextButton";

/**
 * Empty View (Figma에 아직 없음 → 코드 먼저, 2026-12-14). 패널 안의 상태 표시: 일정 없음 · 검색 결과 없음 · 오류.
 * Variant = Empty | No Result | Error (기본 아이콘만 바뀐다) / 컴포넌트 속성: Icon, Title, Description, Action
 */
type Args = Omit<React.ComponentProps<typeof EmptyView>, "icon" | "action"> & {
  /** 보기용: Variant 기본 아이콘 / 없음 / 등록된 아이콘 이름 */
  icon: "default" | "none" | (typeof iconNames)[number];
  /** 보기용: Action 자리에 넣을 버튼 */
  action: "none" | "text-button" | "solid-button";
};

const meta = {
  title: "Components/Empty View",
  // icon·action 컨트롤은 보기용 선택지라 타입이 달라 맞춰 준다 (render에서 실제 값으로 바꾼다)
  component: EmptyView as unknown as React.ComponentType<Args>,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["empty", "no-result", "error"],
      control: { type: "radio", labels: { empty: "Empty", "no-result": "No Result", error: "Error" } },
    },
    icon: {
      name: "Icon",
      options: ["default", "none", ...iconNames],
      control: { type: "select", labels: { default: "Variant 기본 아이콘", none: "없음 (false)" } },
    },
    title: { name: "Title", control: "text" },
    description: { name: "Description", control: "text" },
    action: {
      name: "Action",
      options: ["none", "text-button", "solid-button"],
      control: { type: "radio", labels: { none: "없음", "text-button": "Text Button", "solid-button": "Solid Button" } },
    },
    className: { table: { disable: true } },
  },
  args: {
    variant: "empty",
    icon: "default",
    title: "일정이 없어요",
    description: "인박스의 일정을 끌어오거나 카테고리 옆 +로 추가해 보세요.",
    action: "none",
  },
  render: ({ icon, action, ...args }) => (
    // 바깥 너비는 쓰는 곳이 정한다: 투데이 패널 너비
    <div className="w-today">
      <EmptyView
        {...args}
        icon={icon === "default" ? undefined : icon === "none" ? false : icon}
        action={
          action === "text-button" ? (
            <TextButton>다시 시도</TextButton>
          ) : action === "solid-button" ? (
            <SolidButton>다시 시도</SolidButton>
          ) : undefined
        }
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const VARIANTS: { variant: EmptyViewVariant; name: string; title: string; description: string; action?: string }[] = [
  { variant: "empty", name: "Empty", title: "일정이 없어요", description: "인박스의 일정을 끌어오거나 카테고리 옆 +로 추가해 보세요." },
  { variant: "no-result", name: "No Result", title: "찾는 일정이 없어요", description: "다른 검색어로 찾아보세요." },
  { variant: "error", name: "Error", title: "일정을 불러오지 못했어요", description: "네트워크를 확인하고 다시 시도해 주세요.", action: "다시 시도" },
];

/** 줄: Variant, 칸: 내용 (기본 / Description 없음 / Icon 없음 / Action) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {VARIANTS.flatMap(({ variant, name, title, description, action }) => [
        <VariantCell key={variant} label={`Variant=${name}`}>
          <div className="w-gnb-control">
            <EmptyView variant={variant} title={title} description={description} />
          </div>
        </VariantCell>,
        <VariantCell key={variant + "title"} label={`Variant=${name}, Description=False`}>
          <div className="w-gnb-control">
            <EmptyView variant={variant} title={title} />
          </div>
        </VariantCell>,
        <VariantCell key={variant + "noicon"} label={`Variant=${name}, Icon=False`}>
          <div className="w-gnb-control">
            <EmptyView variant={variant} icon={false} title={title} description={description} />
          </div>
        </VariantCell>,
        <VariantCell key={variant + "action"} label={`Variant=${name}, Action=Text Button`}>
          <div className="w-gnb-control">
            <EmptyView
              variant={variant}
              title={title}
              description={description}
              action={<TextButton>{action ?? "일정 추가"}</TextButton>}
            />
          </div>
        </VariantCell>,
      ])}
      <VariantCell label="Variant=Error, Icon=question, Action=Solid Button">
        <div className="w-gnb-control">
          <EmptyView
            variant="error"
            icon="question"
            title="일정을 불러오지 못했어요"
            description="네트워크를 확인하고 다시 시도해 주세요."
            action={<SolidButton>다시 시도</SolidButton>}
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
