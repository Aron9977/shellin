import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { ResourceOutline } from "./ResourceOutline";

/** Figma: Resource/Outline (364:80764). Select의 리소스: Select 입력 상자의 테두리(같은 모양인 Date Picker 버튼도 쓴다). 64×64 상자에 깔아 보여준다 */
const meta = {
  title: "Components/Select/Resource/Outline",
  component: ResourceOutline,
  argTypes: { focus: { name: "Focus", control: "boolean" } },
  args: { focus: false },
} satisfies Meta<typeof ResourceOutline>;

export default meta;
type Story = StoryObj<typeof meta>;

const Box = ({ focus }: { focus: boolean }) => (
  <div className="relative size-5xl rounded-lg bg-background-elevated">
    <ResourceOutline focus={focus} />
  </div>
);

export const Default: Story = { name: "Default", render: (args) => <Box focus={!!args.focus} /> };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {[false, true].map((focus) => (
        <VariantCell key={String(focus)} label={`Focus=${focus ? "True" : "False"}`}>
          <Box focus={focus} />
        </VariantCell>
      ))}
    </VariantGrid>
  ),
};
