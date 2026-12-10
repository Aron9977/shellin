import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
// useArgs와 함께 쓰므로 React가 아니라 Storybook의 useState를 쓴다 (섞으면 다시 그릴 때 오류)
import { useArgs, useState } from "storybook/preview-api";
import { parseTaskInput } from "@/lib/tasks";
import { TaskInput } from "./TaskInput";

/**
 * Figma: Task Input (84:37764). State = Expanded | Collapsed
 * State 컨트롤은 Collapsed · Expanded 둘뿐이다. 스토리 안에서 입력창을 눌러 포커스하면 실제처럼 Expanded로,
 *   비운 채 밖을 누르면 Collapsed로 바뀌고 컨트롤도 따라 바뀐다 (이전의 "자동 (포커스·입력)" 선택지는 이 동작을 켜는 스토리 전용 값이었다. 2026-12-10에 뺌)
 * Disable: 입력을 막는다. 글을 적을 수 없고 안의 버튼(+, 시계, 별, 보내기)이 모두 Disable
 * 입력하고 Enter를 누르면 아래 목록에 추가된다 (스토리에서 보기용). "제목/설명"은 나눠 보이고, 별을 켜고 적으면 ★가 붙는다.
 */
type Args = Pick<React.ComponentProps<typeof TaskInput>, "state" | "disable" | "placeholder">;

const meta = {
  title: "Components/Task Input",
  argTypes: {
    state: {
      name: "State",
      options: ["collapsed", "expanded"],
      control: { type: "radio", labels: { collapsed: "Collapsed", expanded: "Expanded" } },
    },
    disable: { name: "Disable", control: "boolean" },
    placeholder: { name: "Placeholder", control: "text" },
  },
  args: { state: "collapsed", disable: false, placeholder: "마음껏 쏟아내세요" },
  render: function Render(args) {
    const [, updateArgs] = useArgs<Args>();
    const [value, setValue] = useState("");
    const [added, setAdded] = useState<string[]>([]);
    const [favorite, setFavorite] = useState(false);
    return (
      <div
        className="flex h-[calc(var(--size-control-xl)*3)] w-gnb flex-col justify-end gap-md"
        // 실제 동작처럼: 포커스하면 Expanded, 비운 채 밖으로 나가면 Collapsed (State 컨트롤도 같이 바뀐다)
        onFocus={() => args.state !== "expanded" && updateArgs({ state: "expanded" })}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget) && !value) updateArgs({ state: "collapsed" });
        }}
      >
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

/** 입력창을 눌러 포커스하면 위로 늘어나고(Expanded), 비운 채 밖을 누르면 줄어든다(Collapsed) */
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
      {/* Disable: 입력을 막는다 (안의 버튼도 모두 Disable) */}
      {(["collapsed", "expanded"] as const).map((state) => (
        <VariantCell key={`disable-${state}`} label={`State=${state === "collapsed" ? "Collapsed" : "Expanded"}, Disable=True`}>
          <div className="flex h-[calc(var(--size-control-xl)*3)] w-gnb flex-col justify-end">
            <TaskInput state={state} disable placeholder="마음껏 쏟아내세요" value="" onValueChange={() => {}} onSubmit={() => {}} />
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
