import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection } from "@/stories/VariantGrid";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878). 코드의 props는 2026-12-10에 다시 나눴다 (Figma는 아직 Variant = Truncate | Wrap | Underline)
 *   Variant = Box | Underline | Plain | Box Large
 *     Box: 테두리 상자 (Size=32px Home 검색 · Size=40px 설정 닉네임, Task Detail 제목)
 *     Underline: 밑줄만 (더블클릭 제목/설명 고치기, Task Detail 제목)
 *     Plain: 상자·밑줄 없이 글자만. 다른 상자 안에 넣어 쓴다 (Task Detail 설명)
 *     Box Large: 여러 줄을 미리 열어 둔 큰 상자 (Task Detail 메모). Size·Text Display가 없다
 *   Text Display = Truncate | Wrap (Box · Underline)
 *     Truncate: 한 줄. 넘치면 말줄임(…). Wrap: 말줄임 없이 아래로 늘며 다 보여 주고, 최대 줄 수를 넘으면 안에서 스크롤
 *   Size = 32px | 40px (Box · Underline)
 *   Active: 입력하려고 활성화(포커스)했을 때의 모양. 컨트롤을 켜면 포커스가 없어도 그 모양으로 고정한다 (실제로 눌러 포커스해도 같은 모양)
 *     Box 32px: 배경 fill/alternative + 테두리 line/strong · Box 40px · Box Large: 테두리 label/alternative · Underline: 밑줄 line/neutral → label/normal
 *   Input: 값이 있을 때의 모양 (컨트롤 "Input (값)"에 글을 적는다)
 *   Error: 테두리(밑줄)·커서 status/negative (Box · Box Large는 배경도 status/negative 5%)
 *   Disable: 입력할 수 없다. 글자 label/disable, 상자 fill/alternative + line/alternative, 밑줄 line/alternative
 *   Title(heading) · Supporting Text · Error Message · Character Number(characterLimit): 상자 위 제목과 아래 보조 문구·글자 수. 컨트롤을 비우면 꺼진다
 *     Error=True면 보조 문구 자리에 Error Message가 status/negative로 나온다
 *   Trailing Content: 슬롯(Text Button, Icon Button, 글자 수 등 무엇이든)
 */
type Args = React.ComponentProps<typeof TextField> & { input?: string };

const LONG = "서비스 홈 화면 시안 정리/홈 시안 2종을 정리하고 팀에 공유한 뒤 피드백을 받아 다음 주 회의 전까지 반영하기";

/** Trailing Content 슬롯에 넣어 보는 내용 */
const TRAILING = {
  none: undefined,
  textButton: <TextButton variant="assistive">저장</TextButton>,
  iconButton: <IconButton variant="assistive" icon="x" ariaLabel="지우기" />,
  count: <span className="typo-caption-1-tabular-regular text-label-alternative">0/20</span>,
  two: (
    <>
      <span className="typo-caption-1-tabular-regular text-label-alternative">0/20</span>
      <TextButton variant="assistive">저장</TextButton>
    </>
  ),
};

const meta = {
  title: "Components/TextField",
  component: TextField,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["box", "underline", "plain", "box-large"],
      control: { type: "radio", labels: { box: "Box", underline: "Underline", plain: "Plain", "box-large": "Box Large" } },
    },
    textDisplay: {
      name: "Text Display",
      options: ["truncate", "wrap"],
      control: { type: "radio", labels: { truncate: "Truncate", wrap: "Wrap" } },
      if: { arg: "variant", neq: "box-large" },
    },
    size: { name: "Size", options: ["32px", "40px"], control: { type: "radio" }, if: { arg: "variant", neq: "box-large" } },
    active: { name: "Active", control: "boolean" },
    error: { name: "Error", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    input: { name: "Input (값)", control: "text" },
    placeholder: { name: "Placeholder", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    trailingContent: {
      name: "Trailing Content (슬롯)",
      options: Object.keys(TRAILING),
      mapping: TRAILING,
      control: {
        type: "select",
        labels: { none: "False", textButton: "Text Button", iconButton: "Icon Button", count: "글자 수", two: "글자 수 + Text Button" },
      },
    },
    heading: { name: "Title (비우면 꺼짐)", control: "text" },
    supportingText: { name: "Supporting Text (비우면 꺼짐)", control: "text" },
    errorMessage: { name: "Error Message (Error=True일 때)", control: "text" },
    characterLimit: { name: "Character Number (글자 수 제한, 비우면 꺼짐)", control: { type: "number", min: 1 } },
    maxLines: { name: "최대 줄 수 (Text Display=Wrap)", control: { type: "number", min: 1, max: 6 } },
    rows: { name: "Rows (Box Large)", control: { type: "number", min: 2, max: 10 }, if: { arg: "variant", eq: "box-large" } },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: {
    variant: "box",
    textDisplay: "truncate",
    size: "32px",
    active: false,
    error: false,
    disable: false,
    input: "",
    placeholder: "일정을 검색하세요",
    leadingIcon: "search",
    heading: "",
    supportingText: "",
    errorMessage: "사용할 수 없는 문자가 포함되어 있어요.",
    ariaLabel: "일정 검색",
  },
  render: ({ input, heading, supportingText, errorMessage, characterLimit, ...args }) => (
    // key: Variant·Text Display·Input을 바꾸면 입력 요소를 새로 그린다 (input ↔ textarea, 처음 값)
    <div className="w-today" key={`${args.variant}-${args.textDisplay}-${input}`}>
      <TextField
        {...args}
        defaultValue={input || undefined}
        heading={heading || undefined}
        supportingText={supportingText || undefined}
        errorMessage={errorMessage || undefined}
        characterLimit={characterLimit || undefined}
      />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const SIZES = ["32px", "40px"] as const;
const W = "w-[var(--size-task-detail-w)]";

/** 한 Size의 상태 여덟 칸: Active × Input, Error × Input, Disable × Input */
const STATES: { label: string; props: Partial<Args>; input: boolean }[] = [
  { label: "Active=False, Input=False", props: {}, input: false },
  { label: "Active=False, Input=True", props: {}, input: true },
  { label: "Active=True, Input=False", props: { active: true }, input: false },
  { label: "Active=True, Input=True", props: { active: true }, input: true },
  { label: "Error=True, Input=False", props: { error: true }, input: false },
  { label: "Error=True, Input=True", props: { error: true }, input: true },
  { label: "Disable=True, Input=False", props: { disable: true }, input: false },
  { label: "Disable=True, Input=True", props: { disable: true }, input: true },
];

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <div className="flex flex-col gap-2xl">
      {(
        [
          ["box", "Box"],
          ["underline", "Underline"],
          ["plain", "Plain"],
        ] as const
      ).map(([variant, variantName]) => (
        <VariantSection key={variant} title={`Variant=${variantName}`}>
          <VariantGrid columns={4}>
            {/* 상태: Size마다 Active · Error · Disable × Input */}
            {SIZES.flatMap((size) =>
              STATES.map(({ label, props, input }) => (
                <VariantCell key={`${size}${label}`} label={`Size=${size}, ${label}`}>
                  <div className={W}>
                    <TextField
                      variant={variant}
                      size={size}
                      leadingIcon="search"
                      placeholder="Placeholder"
                      defaultValue={input ? "Text" : undefined}
                      ariaLabel="입력"
                      {...props}
                    />
                  </div>
                </VariantCell>
              )),
            )}
            {/* Text Display: 긴 글은 Truncate면 말줄임, Wrap이면 줄바꿈 */}
            {SIZES.flatMap((size) =>
              (
                [
                  ["truncate", "Truncate"],
                  ["wrap", "Wrap"],
                ] as const
              ).map(([textDisplay, displayName]) => (
                <VariantCell key={`${size}${textDisplay}`} label={`Size=${size}, Text Display=${displayName} (긴 글)`}>
                  <div className={W}>
                    <TextField variant={variant} size={size} textDisplay={textDisplay} leadingIcon="search" defaultValue={LONG} ariaLabel="입력" />
                  </div>
                </VariantCell>
              )),
            )}
            {/* Trailing Content(슬롯), Leading Icon 없음 */}
            <VariantCell label="Size=40px, Trailing Content=Text Button">
              <div className={W}>
                <TextField variant={variant} size="40px" placeholder="닉네임을 입력해 주세요" defaultValue="민규" ariaLabel="닉네임" trailingContent={TRAILING.textButton} />
              </div>
            </VariantCell>
            <VariantCell label="Size=40px, Error=True, Trailing Content=글자 수 + Text Button">
              <div className={W}>
                <TextField variant={variant} size="40px" error placeholder="닉네임을 입력해 주세요" ariaLabel="닉네임" trailingContent={TRAILING.two} />
              </div>
            </VariantCell>
            <VariantCell label="Size=32px, Trailing Content=Icon Button">
              <div className={W}>
                <TextField variant={variant} size="32px" leadingIcon="search" defaultValue="회의 자료" ariaLabel="일정 검색" trailingContent={TRAILING.iconButton} />
              </div>
            </VariantCell>
            <VariantCell label="Size=32px, Leading Icon=False, Text Display=Wrap, Active=True">
              <div className={W}>
                <TextField variant={variant} size="32px" textDisplay="wrap" active defaultValue="서비스 홈 화면 시안 정리/홈 시안 2종 정리" ariaLabel="제목/설명" />
              </div>
            </VariantCell>
            {/* 위·아래 글: Title, Supporting Text, Error Message, Character Number */}
            {SIZES.flatMap((size) => [
              <VariantCell key={`${size}support`} label={`Size=${size}, Title · Supporting Text`}>
                <div className={W}>
                  <TextField variant={variant} size={size} heading="닉네임" supportingText="20자 이내로 입력해 주세요." placeholder="닉네임을 입력해 주세요" ariaLabel="닉네임" />
                </div>
              </VariantCell>,
              <VariantCell key={`${size}count`} label={`Size=${size}, Supporting Text · Character Number`}>
                <div className={W}>
                  <TextField variant={variant} size={size} supportingText="20자 이내로 입력해 주세요." characterLimit={20} defaultValue="민규" ariaLabel="닉네임" />
                </div>
              </VariantCell>,
              <VariantCell key={`${size}error`} label={`Size=${size}, Error=True, Title · Error Message · Character Number`}>
                <div className={W}>
                  <TextField
                    variant={variant}
                    size={size}
                    error
                    heading="닉네임"
                    supportingText="20자 이내로 입력해 주세요."
                    errorMessage="닉네임은 최대 20자까지 입력할 수 있어요."
                    characterLimit={20}
                    defaultValue="스물한 글자가 넘어가는 아주 긴 닉네임입니다"
                    ariaLabel="닉네임"
                  />
                </div>
              </VariantCell>,
              <VariantCell key={`${size}disable`} label={`Size=${size}, Disable=True, Title · Supporting Text`}>
                <div className={W}>
                  <TextField variant={variant} size={size} disable heading="이메일" supportingText="이메일은 바꿀 수 없어요." defaultValue="shellin@example.com" ariaLabel="이메일" />
                </div>
              </VariantCell>,
            ])}
          </VariantGrid>
        </VariantSection>
      ))}
      <VariantSection title="Variant=Box Large (Size · Text Display 없음)">
        <VariantGrid columns={4}>
          {STATES.map(({ label, props, input }) => (
            <VariantCell key={label} label={label}>
              <div className={W}>
                <TextField variant="box-large" rows={4} placeholder="메모" defaultValue={input ? "시연 영상 백업해 두기\n질문 예상 3개" : undefined} ariaLabel="메모" {...props} />
              </div>
            </VariantCell>
          ))}
          <VariantCell label="Title · Supporting Text · Character Number">
            <div className={W}>
              <TextField variant="box-large" rows={4} heading="메모" supportingText="상세 팝업에서만 보여요." characterLimit={200} defaultValue="시연 영상 백업해 두기" ariaLabel="메모" />
            </div>
          </VariantCell>
          <VariantCell label="Error=True, Title · Error Message">
            <div className={W}>
              <TextField variant="box-large" rows={4} error heading="메모" errorMessage="메모를 저장하지 못했어요." defaultValue="시연 영상 백업해 두기" ariaLabel="메모" />
            </div>
          </VariantCell>
        </VariantGrid>
      </VariantSection>
    </div>
  ),
};
