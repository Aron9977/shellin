import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TextButton } from "./TextButton";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878)
 *   Variant=Truncate, Size=32px: Home 검색창. Input(값 있음)·Active(포커스)는 실제 입력 상태가 정한다 (Default에서 눌러 본다)
 *   Variant=Wrap (2026-12-04): 여러 줄 입력. Size=40px와 같은 배경·테두리. Task Detail의 메모
 *   Size=40px (설정 > 계정 닉네임, Task Detail 제목): Error(status/negative), Trailing Content 1(Text Button Assistive "저장")
 *   Outlined=False (코드 전용, Variant=Truncate · Size=32px): 테두리·배경 상자 없이 아이콘과 글자만. Menu의 Search Tab
 *   Variant=Underline (Figma 21:47547): 밑줄만. 줄바꿈되어 늘고 세 줄 넘으면 안에서 스크롤. 더블클릭 제목/설명 고치기
 */
type Args = React.ComponentProps<typeof TextField>;

const meta = {
  title: "Components/TextField",
  component: TextField,
  argTypes: {
    variant: {
      name: "Variant",
      options: ["truncate", "wrap", "underline"],
      control: { type: "radio", labels: { truncate: "Truncate", wrap: "Wrap", underline: "Underline" } },
    },
    size: { name: "Size", options: ["32px", "40px"], control: { type: "radio" } },
    placeholder: { name: "Placeholder", control: "text" },
    leadingIcon: { name: "Leading Icon", options: [undefined, ...iconNames], control: { type: "select" } },
    maxLines: { name: "최대 줄 수 (Underline)", control: { type: "number", min: 1, max: 6 } },
    rows: { name: "Rows (Wrap)", control: { type: "number", min: 2, max: 10 } },
    error: { name: "Error", control: "boolean" },
    outlined: { name: "Outlined (테두리 상자, 32px)", control: "boolean" },
    trailingContent: {
      name: "Trailing Content 1",
      options: ["none", "textButton"],
      mapping: {
        none: undefined,
        textButton: (
          <TextButton variant="assistive">
            저장
          </TextButton>
        ),
      },
      control: { type: "radio", labels: { none: "False", textButton: "Text Button" } },
    },
    ariaLabel: { name: "ariaLabel (스크린리더)" },
  },
  args: {
    variant: "truncate",
    size: "32px",
    placeholder: "일정을 검색하세요",
    leadingIcon: "search",
    ariaLabel: "일정 검색",
    error: false,
    outlined: true,
  },
  render: (args) => (
    <div className="w-today">
      <TextField {...args} />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      <VariantCell label="Variant=Truncate, Size=32px, Input=False">
        <div className="w-today">
          <TextField variant="truncate" size="32px" leadingIcon="search" placeholder="일정을 검색하세요" ariaLabel="일정 검색" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Truncate, Size=32px, Input=True">
        <div className="w-today">
          <TextField variant="truncate" size="32px" leadingIcon="search" defaultValue="회의 자료" ariaLabel="일정 검색" />
        </div>
      </VariantCell>
      {/* Menu의 Search Tab: 테두리·배경 상자 없이 */}
      <VariantCell label="Variant=Truncate, Size=32px, Outlined=False (Menu Search Tab)">
        <div className="w-today">
          <TextField variant="truncate" size="32px" outlined={false} leadingIcon="search" placeholder="검색" ariaLabel="검색" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Truncate, Size=40px, Error=False, Trailing Content 1=True">
        <div className="w-today">
          <TextField
            size="40px"
            ariaLabel="닉네임"
            placeholder="닉네임을 입력해 주세요"
            defaultValue="민규"
            trailingContent={<TextButton variant="assistive">저장</TextButton>}
          />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Truncate, Size=40px, Error=True, Trailing Content 1=True">
        <div className="w-today">
          <TextField
            size="40px"
            ariaLabel="닉네임"
            placeholder="닉네임을 입력해 주세요"
            error
            trailingContent={
              <TextButton variant="assistive" disable>
                저장
              </TextButton>
            }
          />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Truncate, Size=40px, Error=True (Task Detail 제목)">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField size="40px" ariaLabel="제목" placeholder="제목" error />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Wrap, Size=40px, Input=False">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="wrap" size="40px" rows={4} placeholder="메모" ariaLabel="메모" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Wrap, Size=40px, Input=True">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="wrap" size="40px" rows={4} defaultValue={"시연 영상 백업해 두기\n질문 예상 3개"} ariaLabel="메모" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Underline, Size=32px">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="underline" size="32px" maxLines={3} defaultValue="서비스 홈 화면 시안 정리/홈 시안 2종 정리" ariaLabel="제목/설명" />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
