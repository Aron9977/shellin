import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { iconNames, type IconName } from "@/icons";
import { Icon, type IconSize } from "@/components/ui/Icon";

/**
 * Foundations / Icons — src/icons에 등록된 아이콘 전체
 * 레지스트리(src/icons/index.ts)를 그대로 읽어서 그린다. 아이콘을 등록하면 여기에 바로 나온다.
 */

/** 코드 이름 → Figma 이름. 규칙(kebab-case)으로 되돌릴 수 없는 것만 적는다 */
const FIGMA_EXCEPTIONS: Partial<Record<IconName, string>> = {
  "arrows-left": "Icon/Normal/Arrows (Variant=Left)",
  "arrows-right": "Icon/Normal/Arrows (Variant=Right)",
};
const figmaName = (name: IconName) =>
  FIGMA_EXCEPTIONS[name] ??
  `Icon/Normal/${name
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("_")}`;

type Args = { size: IconSize; color: string };

const COLORS = {
  "label/normal": "text-label-normal",
  "label/neutral": "text-label-neutral",
  "label/alternative": "text-label-alternative",
  "primary/normal": "text-primary-normal",
  "denotives/yellow": "text-denotives-yellow",
};

const meta = {
  title: "Foundations/Icons",
  argTypes: {
    size: { name: "Size", options: [12, 14, 16, 18, 20, 24], control: { type: "radio" } },
    color: {
      name: "Color (시맨틱 컬러)",
      options: Object.values(COLORS),
      control: { type: "select", labels: Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])) },
    },
  },
  args: { size: 24, color: "text-label-normal" },
  parameters: { actions: { disable: true } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Icons: Story = {
  name: "Icons",
  render: ({ size, color }) => (
    <section className="flex flex-col gap-md">
      <header className="flex items-baseline gap-xs">
        <h2 className="typo-headline-medium text-label-strong">Icons</h2>
        <span className="typo-label-2-regular text-label-alternative">
          {iconNames.length}개 · src/icons · Figma icon 페이지
        </span>
      </header>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(calc(var(--layout-hour-height)*3.6),1fr))] gap-xs">
        {iconNames.map((name) => (
          <li key={name} className="flex flex-col items-center gap-xs rounded-md bg-background-elevated p-md">
            <span className="flex size-control-xl items-center justify-center">
              <Icon name={name} size={size} className={color} />
            </span>
            <span className="typo-label-2-medium text-label-normal">{name}</span>
            <span className="text-center typo-caption-2-regular text-label-assistive">{figmaName(name)}</span>
          </li>
        ))}
      </ul>
    </section>
  ),
};
