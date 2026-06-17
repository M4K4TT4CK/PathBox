import type { ChatMessage } from "../../types";
import { CopyButton } from "../atoms/CopyButton";

interface ChatBubbleProps {
  msg: ChatMessage;
  isCopied: boolean;
  onCopy: () => void;
}

export function ChatBubble({ msg, isCopied, onCopy }: ChatBubbleProps) {
  if (msg.role === "bot") {
    return (
      <div className="chatbot-msg chatbot-msg-bot">
        <div className="chatbot-msg-wrapper">
          <div className="chatbot-bubble chatbot-bubble-bot" dangerouslySetInnerHTML={{ __html: msg.text }} />
          <CopyButton done={isCopied} onClick={onCopy} />
        </div>
      </div>
    );
  }

  return (
    <div className="chatbot-msg chatbot-msg-user">
      <div className="chatbot-bubble chatbot-bubble-user">{msg.text}</div>
    </div>
  );
}
