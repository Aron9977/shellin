import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState, type ComponentProps } from "react";
import { useArgs } from "storybook/preview-api";
import { ALL_VARIANTS_PARAMETERS, VariantCell, VariantGrid } from "@/stories/VariantGrid";
import { FeedbackDialog } from "./FeedbackDialog";

/**
 * Feedback Dialog (2026-12-16, Figma에 아직 없음 → 코드 먼저). GNB 도움말(?) 아래 편지 버튼으로 여는, 개발자에게 메시지를 보내는 창.
 * 모양이 바뀌는 것: 적은 메시지(없음 · 있음 · 1000자 넘음)와 보내는 중(Sending).
 * Modal(코드 전용): 앱처럼 뒤를 overlay/dimmer로 덮고 화면 가운데에 띄운다. 카드 모양은 같아 Default 컨트롤로만 본다
 */
const meta = {
  title: "Compositions/Feedback Dialog",
  component: FeedbackDialog,
  argTypes: {
    message: { name: "Message", control: "text" },
    sending: { name: "Sending (보내는 중)", control: "boolean" },
    modal: { name: "Modal (뒤를 덮고 가운데)", control: "boolean" },
    onMessageChange: { table: { disable: true } },
    onCancel: { table: { disable: true } },
    onSend: { table: { disable: true } },
  },
  args: { message: "", sending: false, modal: false },
} satisfies Meta<typeof FeedbackDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 입력란에 바로 적어 본다(Message 컨트롤을 바꾸면 그 글로 바뀐다). 전송을 누르면 Sending이 켜지고, 취소하면 처음으로 */
export const Default: Story = {
  name: "Default",
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <DefaultDialog
        {...args}
        onCancel={() => updateArgs({ message: "", sending: false, modal: false })}
        onSend={() => updateArgs({ sending: true })}
      />
    );
  },
};

/** 적은 글은 React 상태로 들고 있는다. 키마다 컨트롤(args)을 거쳐 되돌아오면 빠르게 적을 때 글자가 빠진다 */
function DefaultDialog(props: ComponentProps<typeof FeedbackDialog>) {
  const [message, setMessage] = useState(props.message);
  useEffect(() => setMessage(props.message), [props.message]);
  return <FeedbackDialog {...props} message={message} onMessageChange={setMessage} />;
}

const FILLED = "투데이에서 카테고리 순서를 끌어서 바꾸고 싶어요.\n그리고 주말은 시간표에서 숨길 수 있으면 좋겠어요!";
const MESSAGES = [
  { label: "Message=Empty", message: "" },
  { label: "Message=Filled", message: FILLED },
  { label: "Message=Over Limit", message: "가".repeat(1001) },
] as const;

/** 줄: 적은 메시지(없음 → 전송 Disable, 있음, 1000자 넘음 → 글자 수 빨강·전송 Disable), 칸: Sending */
export const AllVariants: Story = {
  name: "All Variants",
  parameters: ALL_VARIANTS_PARAMETERS,
  render: () => (
    <VariantGrid columns={2}>
      {MESSAGES.flatMap(({ label, message }) =>
        [false, true]
          // 비었거나 1000자를 넘으면 보낼 수 없어 Sending=True 조합이 없다
          .filter((sending) => !(sending && label !== "Message=Filled"))
          .map((sending) => (
            <VariantCell key={label + sending} label={`${label}, Sending=${sending ? "True" : "False"}`}>
              <FeedbackDialog message={message} sending={sending} />
            </VariantCell>
          )),
      )}
    </VariantGrid>
  ),
};
