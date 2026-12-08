import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { useState } from "react";
import { parseTaskInput } from "@/lib/tasks";
import { TaskInput } from "./TaskInput";

/**
 * Figma: Task Input (84:37764). State = Expanded | Collapsed
 * State를 "자동"으로 두면 실제처럼 포커스하거나 입력이 있으면 Expanded, 아니면 Collapsed로 바뀐다.
 * 입력하고 Enter를 누르면 아래 목록에 추가된다 (스토리에서 보기용). "제목/설명"은 나눠 보이고, 별을 켜고 적으면 ★가 붙는다.
 */
type Args = Pick<React.ComponentProps<typeof TaskInput>, "state" | "placeholder">;

const meta = {
  title: "Components/Task Input",
  argTypes: {
    state: {
      name: "State",
      options: [undefined, "collapsed", "expanded"],
      control: {
        type: "radio",
        labels: { undefined: "자동 (포커스·입력)", collapsed: "Collapsed", expanded: "Expanded" },
      },
    },
    placeholder: { name: "Placeholder", control: "text" },
  },
  args: { state: undefined, placeholder: "마음껏 쏟아내세요" },
  render: function Render(args) {
    const [value, setValue] = useState(args.state === "expanded" ? "DS 2차 기획안 제출/ 프론트팀 민성님" : "");
    const [added, setAdded] = useState<string[]>([]);
    const [favorite, setFavorite] = useState(false);
    return (
      <div className="flex h-[calc(var(--size-control-xl)*3)] w-gnb flex-col justify-end gap-md">
        <TaskInput
          {...args}
          value={value}
          onValueChange={setValue}
          favorite={favorite}
          onFavoriteChange={setFavorite}
          onSubmit={() => {
            const draft = parseTaskInput(value);
            if (draft) {
              const text = `${favorite ? "★ " : ""}${draft.title}${draft.description ? ` · ${draft.description}` : ""}`;
              setAdded([text, ...added]);
            }
            setValue("");
            setFavorite(false);
          }}
        />
        {added.length > 0 && (
          <ul className="typo-label-2-regular text-label-alternative">
            {added.map((item, index) => (
              <li key={index}>추가됨: {item}</li>
            ))}
          </ul>
        )}
      </div>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** State를 "자동"으로 두면 실제 동작: 눌러서 포커스하면 위로 늘어나고, 비운 채 밖을 누르면 줄어든다 */
export const Default: Story = { name: "Default" };

export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={3}>
      {(["collapsed", "expanded"] as const).map((state) => (
        <VariantCell key={state} label={`State=${state === "collapsed" ? "Collapsed" : "Expanded"}, Favorite=False`}>
          <div className="flex h-[calc(var(--size-control-xl)*3)] w-gnb flex-col justify-end">
            <TaskInput
              state={state}
              placeholder="마음껏 쏟아내세요"
              value={state === "expanded" ? "DS 2차 기획안 제출/ 프론트팀 민성님" : ""}
              onValueChange={() => {}}
              onSubmit={() => {}}
            />
          </div>
        </VariantCell>
      ))}
      {/* 입력창 별을 켠 채 적기 (GNB 인박스): 추가하면 중요 표시 */}
      <VariantCell label="State=Expanded, Favorite=True">
        <div className="flex h-[calc(var(--size-control-xl)*3)] w-gnb flex-col justify-end">
          <TaskInput
            state="expanded"
            placeholder="마음껏 쏟아내세요"
            value="DS 2차 기획안 제출/ 프론트팀 민성님"
            favorite
            onValueChange={() => {}}
            onSubmit={() => {}}
          />
        </div>
      </VariantCell>
    </VariantGrid>
  ),
};
