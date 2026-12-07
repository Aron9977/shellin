import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames } from "@/icons";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { TextField } from "./TextField";

/**
 * Figma: TextField (21:43878)
 *   Variant=Truncate, Size=32px: Home 검색창. Input(값 있음)·Active(포커스)는 실제 입력 상태가 정한다 (Default에서 눌러 본다)
 *   Variant=Wrap (2026-12-04): 여러 줄 입력. Size=40px와 같은 배경·테두리. Task Detail의 메모
 *   Variant=Underline (Figma 21:47547): 밑줄만. 줄바꿈되어 늘고 세 줄 넘으면 안에서 스크롤. 더블클릭 제목/설명 고치기
 */
type Args = React.ComponentProps<typeof TextField>;

const meta = {
  title: "TextField",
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
    label: { name: "label (스크린리더)" },
  },
  args: {
    variant: "truncate",
    size: "32px",
    placeholder: "일정을 검색하세요",
    leadingIcon: "search",
    label: "일정 검색",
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
          <TextField variant="truncate" size="32px" leadingIcon="search" placeholder="일정을 검색하세요" label="일정 검색" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Truncate, Size=32px, Input=True">
        <div className="w-today">
          <TextField variant="truncate" size="32px" leadingIcon="search" defaultValue="회의 자료" label="일정 검색" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Wrap, Size=40px, Input=False">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="wrap" size="40px" rows={4} placeholder="메모" label="메모" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Wrap, Size=40px, Input=True">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="wrap" size="40px" rows={4} defaultValue={"시연 영상 백업해 두기\n질문 예상 3개"} label="메모" />
        </div>
      </VariantCell>
      <VariantCell label="Variant=Underline, Size=32px">
        <div className="w-[var(--size-task-detail-w)]">
          <TextField variant="underline" size="32px" maxLines={3} defaultValue="서비스 홈 화면 시안 정리/홈 시안 2종 정리" label="제목/설명" />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
