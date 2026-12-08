import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { iconNames } from "@/icons";
import { Icon, type IconSize } from "./Icon";

/**
 * Icon — src/icons에 등록된 아이콘 하나를 그린다 (Figma Icon/Normal/…, 원본 16×16).
 * props: Name → name (등록된 이름만), Size → size (아이콘 크기 토큰이 있는 12·14·16·18·20·24)
 * 색은 부모 글자색(text-* 시맨틱 컬러)을 따른다.
 * 등록된 아이콘 전체 목록은 Foundations/Icons에 있다.
 */
const SIZES: IconSize[] = [12, 14, 16, 18, 20, 24];

const meta = {
  title: "Components/Icon",
  component: Icon,
  argTypes: {
    name: { name: "Name", options: iconNames, control: { type: "select" } },
    size: { name: "Size", options: SIZES, control: { type: "radio" } },
    className: { table: { disable: true } },
  },
  args: { name: "star-fill", size: 16 },
  render: (args) => (
    <span className="text-label-normal">
      <Icon {...args} />
    </span>
  ),
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={SIZES.length}>
      {SIZES.map((size) => (
        <VariantCell key={size} label={`Size=${size}`}>
          <span className="text-label-normal">
            <Icon name="star-fill" size={size} />
          </span>
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
