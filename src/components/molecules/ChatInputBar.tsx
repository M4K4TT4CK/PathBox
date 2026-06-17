import type { RefObject } from "react";

interface ChatInputBarProps {
  value: string;
  placeholder?: string;
  disabled: boolean;
  inputRef: RefObject<HTMLInputElement>;
  onChange: (value: string) => void;
  onSend: (text: string) => void;
}

export function ChatInputBar({ value, placeholder, disabled, inputRef, onChange, onSend }: ChatInputBarProps) {
  return (
    <div className="chatbot-input-bar">
      <input
        ref={inputRef}
        className="chatbot-input"
        placeholder={placeholder ?? "Ask me anything…"}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSend(value); }}
      />
      <button
        className="chatbot-send-btn"
        onClick={() => onSend(value)}
        disabled={!value.trim() || disabled}
        aria-label="Send"
      >
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10l14-7-14 7v3.5L14 10 3 13.5V10z" />
        </svg>
      </button>
    </div>
  );
}
