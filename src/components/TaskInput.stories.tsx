import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { TaskInput } from "./TaskInput";

/**
 * Figma: Task Input (84:37764). State = Expanded | Collapsed
 * 입력하고 Enter를 누르면 아래 목록에 추가된다 (스토리에서 보기용).
 */
type Args = Pick<React.ComponentProps<typeof TaskInput>, "state" | "placeholder">;

const meta = {
  title: "Task Input",
  argTypes: {
    state: {
      name: "State",
      options: ["collapsed", "expanded"],
      control: { type: "radio", labels: { collapsed: "Collapsed", expanded: "Expanded" } },
    },
    placeholder: { name: "Placeholder", control: "text" },
  },
  args: { state: "collapsed", placeholder: "마음껏 쏟아내세요" },
  render: function Render(args) {
    const [value, setValue] = useState(args.state === "expanded" ? "DS 2차 기획안 제출/ 프론트팀 민성님" : "");
    const [added, setAdded] = useState<string[]>([]);
    return (
      <div className="flex w-gnb flex-col gap-md">
        <TaskInput
          {...args}
          value={value}
          onValueChange={setValue}
          onSubmit={() => {
            if (value.trim()) setAdded([value.trim(), ...added]);
            setValue("");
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

export const Collapsed: Story = { name: "State=Collapsed" };
export const Expanded: Story = { name: "State=Expanded", args: { state: "expanded" } };
