import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ColorSwatch } from "./ColorSwatch";
import { ResourceContent } from "./ResourceContent";
import { StatusToggle } from "./StatusToggle";

/** Leading Content 슬롯에 넣어 볼 것 (슬롯이라 무엇이든 넣는다) */
const LEADING = {
  없음: undefined,
  "Color Swatch": <ColorSwatch size="small" color="var(--denotives-violet)" />,
  "Status Toggle": <StatusToggle readOnly state="in-progress" ariaLabel="진행중" />,
};

/**
 * Menu의 리소스 (2026-12-09, 이전 사이드바 자리 Components/Resource/Content): Menu의 항목 한 칸.
 * Figma: Resource/Content (362:82263). Variant=Normal의 16개 조합
 * (Vertical Padding 12px·8px × Active × Caption × Disable).
 * Fill Width(List Cell의 Fill Width 그대로): True면 좌우 space/sm을 스스로 갖고 너비를 꽉 채운다
 * Focus(코드 전용): Menu에서 ↑↓로 옮긴 항목의 인터랙션 레이어
 * Leading Content(List Cell의 Leading Content 그대로, 2026-12-10): 제목 왼쪽 슬롯. 카테고리 색(Color Swatch), 상태(Status Toggle Read Only)
 * Negative(코드 먼저): 지우기 같은 위험한 동작. 제목이 status/negative (Task Menu·설정 카테고리 메뉴의 "삭제")
 * Variant=Radio·Checkbox(32개)는 Figma에서 아직 빈 시안(10% 투명, 컨트롤 없음)이라 만들지 않았다.
 */
const meta = {
  title: "Components/Menu/Resource/Content",
  component: ResourceContent,
  argTypes: {
    variant: { name: "Variant", options: ["normal"], control: { type: "radio", labels: { normal: "Normal" } } },
    verticalPadding: { name: "Vertical Padding", options: ["12px", "8px"], control: { type: "radio" } },
    active: { name: "Active", control: "boolean" },
    caption: { name: "Caption", control: "text" },
    leadingContent: { name: "Leading Content", options: Object.keys(LEADING), mapping: LEADING, control: { type: "radio" } },
    disable: { name: "Disable", control: "boolean" },
    fillWidth: { name: "Fill Width", control: "boolean" },
    label: { name: "Label", control: "text" },
    focus: { name: "Focus (키보드 선택)", control: "boolean" },
    negative: { name: "Negative", control: "boolean" },
  },
  args: { variant: "normal", verticalPadding: "12px", active: false, disable: false, fillWidth: false, focus: false, negative: false, label: "텍스트" },
} satisfies Meta<typeof ResourceContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Default",
  // Fill Width=True면 좌우 여백을 Content가 스스로 가져서 바깥 여백 없이 놓는다
  render: (args) => (
    <div className={args.fillWidth ? "w-[var(--size-menu-w)]" : "w-[var(--size-menu-w)] px-lg"}>
      <ResourceContent {...args} />
    </div>
  ),
};

const bool = (v: boolean) => (v ? "True" : "False");

/** 줄: Vertical Padding × Caption, 칸: Active × Disable (16개) + Menu 키보드 선택(Focused) */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={4}>
      {(["12px", "8px"] as const).flatMap((verticalPadding) =>
        [false, true].flatMap((caption) =>
          [false, true].flatMap((active) =>
            [false, true].map((disable) => (
              <VariantCell
                key={`${verticalPadding}${caption}${active}${disable}`}
                label={`Vertical Padding=${verticalPadding}, Caption=${bool(caption)}, Active=${bool(active)}, Disable=${bool(disable)}`}
              >
                <div className="w-[var(--size-menu-w)] px-lg">
                  <ResourceContent
                    variant="normal"
                    verticalPadding={verticalPadding}
                    caption={caption ? "설명" : undefined}
                    active={active}
                    disable={disable}
                    label="텍스트"
                  />
                </div>
              </VariantCell>
            )),
          ),
        ),
      )}
      {[false, true].map((active) => (
        <VariantCell key={`focused${active}`} label={`Vertical Padding=8px, Active=${bool(active)}, Focus=True`}>
          <div className="w-[var(--size-menu-w)] px-lg">
            <ResourceContent variant="normal" verticalPadding="8px" active={active} focus label="텍스트" />
          </div>
        </VariantCell>
      ))}
      {/* Fill Width=True: 좌우 space/sm을 스스로 갖고 너비를 꽉 채운다 (바깥 여백 없이 놓았다) */}
      {(["12px", "8px"] as const).flatMap((verticalPadding) =>
        [false, true].map((active) => (
          <VariantCell
            key={`fill${verticalPadding}${active}`}
            label={`Vertical Padding=${verticalPadding}, Fill Width=True, Active=${bool(active)}`}
          >
            <div className="w-[var(--size-menu-w)]">
              <ResourceContent variant="normal" verticalPadding={verticalPadding} fillWidth active={active} label="텍스트" />
            </div>
          </VariantCell>
        )),
      )}
      {(["Color Swatch", "Status Toggle"] as const).flatMap((leading) =>
        [false, true].map((active) => (
          <VariantCell key={leading + active} label={`Vertical Padding=8px, Leading Content=${leading}, Active=${bool(active)}`}>
            <div className="w-[var(--size-menu-w)] px-lg">
              <ResourceContent variant="normal" verticalPadding="8px" active={active} leadingContent={LEADING[leading]} label="텍스트" />
            </div>
          </VariantCell>
        )),
      )}
      <VariantCell label="Vertical Padding=8px, Negative=True">
        <div className="w-[var(--size-menu-w)] px-lg">
          <ResourceContent variant="normal" verticalPadding="8px" negative label="삭제" />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
