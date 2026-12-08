import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useArgs } from "storybook/preview-api";
import {
  ALL_VARIANTS_PARAMETERS,
  VariantCell,
  VariantGrid,
  VariantSection,
  VariantSections,
} from "@/stories/VariantGrid";
import { StatusToggle, type StatusToggleState } from "./StatusToggle";
import { IconButton } from "./IconButton";
import { ListCell, type ListCellVerticalPadding } from "./ListCell";
import { NumberButton } from "./NumberButton";

/**
 * Figma: List Cell (7:20369)
 * variant 속성: Vertical Padding, Vertical Align, Fill Width, Text Ellipsis, Selected, Disable (160조합 모두 Figma에 있다)
 * Leading/Trailing 콘텐츠는 Figma의 Instance Swap 자리라 보기용 컨트롤로 둔다.
 */
type Args = React.ComponentProps<typeof ListCell> & {
  leading: "none" | StatusToggleState;
  trailing: "none" | "value" | "star" | "number";
};

const PADDINGS: ListCellVerticalPadding[] = ["none", "4px", "8px", "12px", "16px"];
const PADDING_LABEL: Record<ListCellVerticalPadding, string> = {
  none: "None",
  "4px": "4px",
  "8px": "8px",
  "12px": "12px",
  "16px": "16px",
};
const NEXT_LEADING = { unchecked: "in-progress", "in-progress": "checked", checked: "unchecked" } as const;
const tf = (v: boolean) => (v ? "True" : "False");

/** Figma 기본 Trailing Content: "값" (Body 1/Regular, label/alternative) */
const Value = () => <span className="typo-body-1-regular whitespace-nowrap text-label-alternative">값</span>;

const meta = {
  title: "Components/List Cell",
  component: ListCell,
  argTypes: {
    label: { name: "Label", control: "text" },
    caption: { name: "Caption", control: "text" },
    verticalPadding: {
      name: "Vertical Padding",
      options: PADDINGS,
      control: { type: "radio", labels: PADDING_LABEL },
    },
    verticalAlign: {
      name: "Vertical Align",
      options: ["top", "center"],
      control: { type: "radio", labels: { top: "Top", center: "Center" } },
    },
    fillWidth: { name: "Fill Width", control: "boolean" },
    textEllipsis: { name: "Text Ellipsis", control: "boolean" },
    selected: { name: "Selected", control: "boolean" },
    disable: { name: "Disable", control: "boolean" },
    leading: {
      name: "Leading Content",
      options: ["none", "unchecked", "checked", "in-progress"],
      control: {
        type: "select",
        labels: {
          none: "없음",
          unchecked: "Check box (Unchecked)",
          checked: "Check box (Checked)",
          "in-progress": "Check box (In Progress)",
        },
      },
    },
    trailing: {
      name: "Trailing Content",
      options: ["none", "value", "star", "number"],
      control: {
        type: "select",
        labels: { none: "없음", value: "값", star: "Icon Button (Star)", number: "Number Button" },
      },
    },
    chevron: { name: "┗ Chevron", control: "boolean" },
    interactive: { name: "Interaction", control: "boolean" },
    leadingContent: { table: { disable: true } },
    trailingContent: { table: { disable: true } },
    labelClassName: { table: { disable: true } },
  },
  args: {
    label: "서비스 홈 화면 시안 정리",
    caption: "09:30–11:00 · 홈 시안 2종 정리",
    verticalPadding: "4px",
    verticalAlign: "top",
    fillWidth: false,
    textEllipsis: false,
    selected: false,
    disable: false,
    leading: "unchecked",
    trailing: "none",
    interactive: true,
    chevron: false,
  },
  // Leading 체크박스는 Status Toggle 그대로다: 누를 때마다 Unchecked → In Progress → Checked (컨트롤 값도 같이 바뀐다)
  render: function Render({ leading, trailing, ...args }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <div className="w-today">
        <ListCell
          {...args}
          leadingContent={
            leading === "none" ? undefined : (
              <StatusToggle ariaLabel="상태" state={leading} onClick={() => updateArgs({ leading: NEXT_LEADING[leading] })} />
            )
          }
          trailingContent={
            trailing === "value" ? (
              <Value />
            ) : trailing === "star" ? (
              <IconButton variant="assistive" ariaLabel="중요" icon="star-fill" iconClassName="text-denotives-yellow" />
            ) : trailing === "number" ? (
              <NumberButton className="ml-lg">4</NumberButton>
            ) : undefined
          }
        />
      </div>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

/** 칸(가로) = Fill Width × Selected × Disable */
const COLUMNS = [false, true].flatMap((fillWidth) =>
  [false, true].flatMap((selected) => [false, true].map((disable) => ({ fillWidth, selected, disable }))),
);

/**
 * 섹션 = Text Ellipsis × Vertical Align, 줄(세로) = Vertical Padding, 칸(가로) = Fill Width × Selected × Disable.
 * Figma와 같이 Leading은 체크박스, Trailing은 "값". Text Ellipsis를 보이게 제목·보조 문구를 길게 둔다.
 */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantSections>
      {[false, true].flatMap((textEllipsis) =>
        (["top", "center"] as const).map((verticalAlign) => (
          <VariantSection
            key={`${textEllipsis}-${verticalAlign}`}
            title={`Text Ellipsis=${tf(textEllipsis)}, Vertical Align=${verticalAlign === "top" ? "Top" : "Center"}`}
          >
            <VariantGrid columns={COLUMNS.length}>
              {PADDINGS.flatMap((verticalPadding) =>
                COLUMNS.map(({ fillWidth, selected, disable }) => (
                  <VariantCell
                    key={`${verticalPadding}-${fillWidth}-${selected}-${disable}`}
                    className="w-today"
                    label={`Vertical Padding=${PADDING_LABEL[verticalPadding]}, Vertical Align=${verticalAlign === "top" ? "Top" : "Center"}, Fill Width=${tf(fillWidth)}, Text Ellipsis=${tf(textEllipsis)}, Selected=${tf(selected)}, Disable=${tf(disable)}`}
                  >
                    <ListCell
                      label="서비스 홈 화면 시안 정리와 다음 주 회의 자료 준비"
                      caption="09:30–11:00 · 홈 시안 2종 정리, 회의 자료 초안 공유"
                      verticalPadding={verticalPadding}
                      verticalAlign={verticalAlign}
                      fillWidth={fillWidth}
                      textEllipsis={textEllipsis}
                      selected={selected}
                      disable={disable}
                      leadingContent={<StatusToggle ariaLabel="상태" state="unchecked" />}
                      trailingContent={<Value />}
                    />
                  </VariantCell>
                )),
              )}
            </VariantGrid>
          </VariantSection>
        )),
      )}
    </VariantSections>
  ),
};
