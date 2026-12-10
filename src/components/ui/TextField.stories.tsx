import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid, VariantSection } from "@/stories/VariantGrid";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878). 코드의 props는 2026-12-10에 다시 나눴다 (Figma는 아직 Variant = Truncate | Wrap | Underline)
 *   Variant = Box | Underline | Box Large
 *     Box: 테두리 상자 (Size=32px Home 검색 · Size=40px 설정 닉네임, Task Detail 제목)
 *     Underline: 밑줄만 (더블클릭 제목/설명 고치기)
 *     Box Large: 여러 줄을 미리 열어 둔 큰 상자 (Task Detail 메모). Size·Text Display가 없다
 *   Text Display = Truncate | Wrap (Box · Underline)
 *     Truncate: 한 줄. 넘치면 말줄임(…). Wrap: 말줄임 없이 아래로 늘며 다 보여 주고, 최대 줄 수를 넘으면 안에서 스크롤
 *   Size = 32px | 40px (Box · Underline)
 *   Error: 테두리(밑줄)·커서 status/negative (Box · Box Large는 배경도 status/negative 5%)
 *   Disable: 입력할 수 없다. 글자 label/disable, 상자 fill/alternative + line/alternative, 밑줄 line/alternative (Select의 Disable과 같은 규칙)
 *   Trailing Content: 슬롯(Text Button, Icon Button, 글자 수 등 무엇이든)
 *   Outlined=False (코드 전용, Box · 32px): 테두리·배경 상자 없이 아이콘과 글자만. Menu의 Search Tab
 * Input(값 있음)·Active(포커스)는 실제 입력 상태가 정한다 (Default에서 눌러 본다)
 */
type Args = React.ComponentProps<typeof TextField>;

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
      options: ["box", "underline", "box-large"],
      control: { type: "radio", labels: { box: "Box", underline: "Underline", "box-large": "Box Large" } },
    },
    textDisplay: {
      name: "Text Display",
      options: ["truncate", "wrap"],
      control: { type: "radio", labels: { truncate: "Truncate", wrap: "Wrap" } },
      if: { arg: "variant", neq: "box-large" },
    },
    size: { name: "Size", options: ["32px", "40px"], control: { type: "radio" }, if: { arg: "variant", neq: "box-large" } },
    placeholder: { name: "Placeholder", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    maxLines: { name: "최대 줄 수 (Text Display=Wrap)", control: { type: "number", min: 1, max: 6 } },
    rows: { name: "Rows (Box Large)", control: { type: "number", min: 2, max: 10 }, if: { arg: "variant", eq: "box-large" } },
    error: { name: "Error", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    outlined: { name: "Outlined (테두리 상자, Box · 32px)", control: "boolean" },
    trailingContent: {
      name: "Trailing Content (슬롯)",
      options: Object.keys(TRAILING),
      mapping: TRAILING,
      control: {
        type: "select",
        labels: { none: "False", textButton: "Text Button", iconButton: "Icon Button", count: "글자 수", two: "글자 수 + Text Button" },
      },
    },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: {
    variant: "box",
    textDisplay: "truncate",
    size: "32px",
    placeholder: "일정을 검색하세요",
    leadingIcon: "search",
    ariaLabel: "일정 검색",
    error: false,
    disable: false,
    outlined: true,
  },
  render: (args) => (
    // key: Variant·Text Display를 바꾸면 입력 요소(input ↔ textarea)가 바뀌어 새로 그린다
    <div className="w-today" key={`${args.variant}-${args.textDisplay}`}>
      <TextField {...args} />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const SIZES = ["32px", "40px"] as const;
const DISPLAYS = [
  ["truncate", "Truncate"],
  ["wrap", "Wrap"],
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <div className="flex flex-col gap-2xl">
      {/* 줄: Size, 칸: Text Display × (비어 있음 · 긴 글). 긴 글은 Truncate면 말줄임, Wrap이면 줄바꿈 */}
      {(
        [
          ["box", "Box"],
          ["underline", "Underline"],
        ] as const
      ).map(([variant, variantName]) => (
        <VariantSection key={variant} title={`Variant=${variantName}`}>
          <VariantGrid columns={4}>
            {SIZES.flatMap((size) =>
              DISPLAYS.flatMap(([textDisplay, displayName]) =>
                [false, true].map((input) => (
                  <VariantCell
                    key={`${size}${textDisplay}${input}`}
                    label={`Size=${size}, Text Display=${displayName}, Input=${input ? "True" : "False"}`}
                  >
                    <div className="w-[var(--size-task-detail-w)]">
                      <TextField
                        variant={variant}
                        size={size}
                        textDisplay={textDisplay}
                        leadingIcon="search"
                        placeholder="Placeholder"
                        defaultValue={input ? LONG : undefined}
                        ariaLabel="입력"
                      />
                    </div>
                  </VariantCell>
                )),
              ),
            )}
            {/* Error, Trailing Content(슬롯), Leading Icon 없음 */}
            {SIZES.map((size) => (
              <VariantCell key={`error${size}`} label={`Size=${size}, Error=True`}>
                <div className="w-[var(--size-task-detail-w)]">
                  <TextField variant={variant} size={size} error placeholder="Placeholder" defaultValue="Text" ariaLabel="입력" />
                </div>
              </VariantCell>
            ))}
            {/* Disable: 비어 있음 · 값 있음 */}
            {SIZES.flatMap((size) =>
              [false, true].map((input) => (
                <VariantCell key={`disable${size}${input}`} label={`Size=${size}, Disable=True, Input=${input ? "True" : "False"}`}>
                  <div className="w-[var(--size-task-detail-w)]">
                    <TextField
                      variant={variant}
                      size={size}
                      disable
                      leadingIcon="search"
                      placeholder="Placeholder"
                      defaultValue={input ? "Text" : undefined}
                      ariaLabel="입력"
                    />
                  </div>
                </VariantCell>
              )),
            )}
            <VariantCell label="Size=40px, Trailing Content=Text Button">
              <div className="w-[var(--size-task-detail-w)]">
                <TextField variant={variant} size="40px" placeholder="닉네임을 입력해 주세요" defaultValue="민규" ariaLabel="닉네임" trailingContent={TRAILING.textButton} />
              </div>
            </VariantCell>
            <VariantCell label="Size=40px, Error=True, Trailing Content=글자 수 + Text Button">
              <div className="w-[var(--size-task-detail-w)]">
                <TextField variant={variant} size="40px" error placeholder="닉네임을 입력해 주세요" ariaLabel="닉네임" trailingContent={TRAILING.two} />
              </div>
            </VariantCell>
            <VariantCell label="Size=32px, Trailing Content=Icon Button">
              <div className="w-[var(--size-task-detail-w)]">
                <TextField variant={variant} size="32px" leadingIcon="search" defaultValue="회의 자료" ariaLabel="일정 검색" trailingContent={TRAILING.iconButton} />
              </div>
            </VariantCell>
            <VariantCell label="Size=32px, Leading Icon=False, Text Display=Wrap">
              <div className="w-[var(--size-task-detail-w)]">
                <TextField variant={variant} size="32px" textDisplay="wrap" defaultValue="서비스 홈 화면 시안 정리/홈 시안 2종 정리" ariaLabel="제목/설명" />
              </div>
            </VariantCell>
            {variant === "box" && (
              // Menu의 Search Tab: 테두리·배경 상자 없이
              <>
                <VariantCell label="Size=32px, Outlined=False (Menu Search Tab)">
                  <div className="w-[var(--size-task-detail-w)]">
                    <TextField variant="box" size="32px" outlined={false} leadingIcon="search" placeholder="검색" ariaLabel="검색" />
                  </div>
                </VariantCell>
                <VariantCell label="Size=32px, Outlined=False, Disable=True">
                  <div className="w-[var(--size-task-detail-w)]">
                    <TextField variant="box" size="32px" outlined={false} disable leadingIcon="search" placeholder="검색" ariaLabel="검색" />
                  </div>
                </VariantCell>
              </>
            )}
          </VariantGrid>
        </VariantSection>
      ))}
      <VariantSection title="Variant=Box Large (Size · Text Display 없음)">
        <VariantGrid columns={4}>
          <VariantCell label="Input=False">
            <div className="w-[var(--size-task-detail-w)]">
              <TextField variant="box-large" rows={4} placeholder="메모" ariaLabel="메모" />
            </div>
          </VariantCell>
          <VariantCell label="Input=True">
            <div className="w-[var(--size-task-detail-w)]">
              <TextField variant="box-large" rows={4} defaultValue={"시연 영상 백업해 두기\n질문 예상 3개"} ariaLabel="메모" />
            </div>
          </VariantCell>
          <VariantCell label="Error=True">
            <div className="w-[var(--size-task-detail-w)]">
              <TextField variant="box-large" rows={4} error defaultValue="메모" ariaLabel="메모" />
            </div>
          </VariantCell>
          <VariantCell label="Disable=True">
            <div className="w-[var(--size-task-detail-w)]">
              <TextField variant="box-large" rows={4} disable defaultValue="메모" ariaLabel="메모" />
            </div>
          </VariantCell>
        </VariantGrid>
      </VariantSection>
    </div>
  ),
};
