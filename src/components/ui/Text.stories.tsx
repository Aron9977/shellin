import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { Text } from "./Text";

/**
 * Figma: TextField 안의 "Text" 인스턴스 (21:47553). TextField의 리소스: 입력란 안에 들어가는 글자 그 자체(커서 + 글자).
 * 상자·밑줄·아이콘이 없다. TextField(Box · Underline)가 이것을 품고, 상자 없이 글자만 놓는 곳은 이것을 바로 쓴다
 * (Task Detail의 제목 · 설명 · 메모: 평소에는 글자만 보이고 포커스했을 때만 Task Detail이 상자를 그린다).
 * 눌러서 바로 적어 볼 수 있다.
 */
const meta = {
  title: "Components/TextField/Resource/Text",
  component: Text,
  argTypes: {
    textDisplay: {
      name: "Text Display",
      options: ["truncate", "wrap"],
      control: { type: "radio", labels: { truncate: "Truncate", wrap: "Wrap" } },
    },
    size: { name: "Size", options: ["32px", "40px"], control: { type: "radio" } },
    weight: {
      name: "Weight",
      options: ["regular", "medium"],
      control: { type: "radio", labels: { regular: "Regular", medium: "Medium" } },
    },
    error: { name: "Error", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    minLines: { name: "┗ Min Lines", control: { type: "number", min: 1 }, if: { arg: "textDisplay", eq: "wrap" } },
    maxLines: { name: "┗ Max Lines", control: { type: "number", min: 1 }, if: { arg: "textDisplay", eq: "wrap" } },
    placeholder: { name: "Placeholder", control: "text" },
    defaultValue: { name: "Text", control: "text" },
  },
  args: {
    textDisplay: "truncate",
    size: "32px",
    weight: "regular",
    error: false,
    disable: false,
    minLines: 1,
    maxLines: 3,
    placeholder: "Text",
    defaultValue: "",
    ariaLabel: "Text",
  },
  decorators: [
    (Story) => (
      <div className="flex w-today">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

const LONG = "길게 적은 글은 Truncate면 한 줄에서 말줄임되고 Wrap이면 아래로 늘어나며 다 보입니다. 줄 수가 Max Lines를 넘으면 안에서 스크롤합니다.";

const CELLS = [
  { label: "Size=32px, Weight=Regular (비어 있음)", props: {} },
  { label: "Size=32px, Weight=Regular", props: { defaultValue: "주간 회의 자료 준비" } },
  { label: "Size=32px, Weight=Medium", props: { weight: "medium", defaultValue: "주간 회의 자료 준비" } },
  { label: "Size=40px, Weight=Regular", props: { size: "40px", defaultValue: "주간 회의 자료 준비" } },
  { label: "Size=40px, Weight=Medium", props: { size: "40px", weight: "medium", defaultValue: "주간 회의 자료 준비" } },
  { label: "Text Display=Truncate (긴 글)", props: { defaultValue: LONG } },
  { label: "Text Display=Wrap (긴 글)", props: { textDisplay: "wrap", defaultValue: LONG } },
  { label: "Text Display=Wrap, Min Lines=3, Max Lines=8 (Task Detail 메모)", props: { textDisplay: "wrap", size: "40px", minLines: 3, maxLines: 8, placeholder: "자세한 내용을 적어 두세요" } },
  { label: "Error=True", props: { error: true, defaultValue: "주간 회의 자료 준비" } },
  { label: "Disable=True", props: { disable: true, defaultValue: "주간 회의 자료 준비" } },
] as const;

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {CELLS.map(({ label, props }) => (
        <VariantCell key={label} label={label}>
          <div className="flex w-today">
            <Text ariaLabel={label} placeholder="Text" {...props} />
          </div>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
