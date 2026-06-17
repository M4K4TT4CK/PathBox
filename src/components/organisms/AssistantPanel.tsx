import { useEffect, useRef, type RefObject } from "react";
import type { AssistantConfig, ChatMessage } from "../../types";
import { hasWalkthrough } from "../../engine";
import { TypingIndicator } from "../atoms/TypingIndicator";
import { ChatBubble } from "../molecules/ChatBubble";
import { ChipList } from "../molecules/ChipList";
import { ChatInputBar } from "../molecules/ChatInputBar";
import { PanelHeader } from "../molecules/PanelHeader";
import { TopicsPanel } from "../molecules/TopicsPanel";
import { TakeMeToPanel } from "../molecules/TakeMeToPanel";

interface AssistantPanelProps {
  open: boolean;
  expanded: boolean;
  config: AssistantConfig;
  messages: ChatMessage[];
  typing: boolean;
  chips: string[];
  input: string;
  copiedId: number | null;
  showTopics: boolean;
  showTakeMeTo: boolean;
  screen?: string;
  walkthroughEnabled: boolean;
  soundEnabled: boolean;
  inputRef: RefObject<HTMLInputElement>;
  onInputChange: (value: string) => void;
  onSend: (text: string) => void;
  onClose: () => void;
  onToggleExpand: () => void;
  onToggleSound: () => void;
  onToggleWalkthrough: () => void;
  onToggleTopics: () => void;
  onToggleTakeMeTo: () => void;
  onNavigate?: (screen: string) => void;
  onCopyMessage: (msg: ChatMessage) => void;
}

export function AssistantPanel({
  open,
  expanded,
  config,
  messages,
  typing,
  chips,
  input,
  copiedId,
  showTopics,
  showTakeMeTo,
  screen,
  walkthroughEnabled,
  soundEnabled,
  inputRef,
  onInputChange,
  onSend,
  onClose,
  onToggleExpand,
  onToggleSound,
  onToggleWalkthrough,
  onToggleTopics,
  onToggleTakeMeTo,
  onNavigate,
  onCopyMessage,
}: AssistantPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  return (
    <div
      className={[
        "chatbot-panel",
        open ? "chatbot-panel-open" : "",
        expanded ? "chatbot-panel-expanded" : "",
      ].filter(Boolean).join(" ")}
      role="dialog"
      aria-label={`${config.branding.name} ${config.branding.tagline}`}
    >
      <PanelHeader
        branding={config.branding}
        soundEnabled={soundEnabled}
        expanded={expanded}
        showTakeMeTo={showTakeMeTo}
        showTopics={showTopics}
        walkthroughEnabled={walkthroughEnabled}
        hasWalkthrough={hasWalkthrough(config, screen)}
        onClose={onClose}
        onToggleSound={onToggleSound}
        onToggleExpand={onToggleExpand}
        onToggleWalkthrough={onToggleWalkthrough}
        onToggleTakeMeTo={onToggleTakeMeTo}
        onToggleTopics={onToggleTopics}
      />

      {showTakeMeTo && (
        <TakeMeToPanel
          destinations={config.navDestinations}
          onNavigate={(s) => { onNavigate?.(s); }}
        />
      )}

      {showTopics && (
        <TopicsPanel
          commandGroups={config.commandGroups}
          onCommand={onSend}
        />
      )}

      <div className="chatbot-messages">
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            msg={msg}
            isCopied={copiedId === msg.id}
            onCopy={() => onCopyMessage(msg)}
          />
        ))}
        {typing && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <ChipList chips={chips} onSelect={onSend} />

      <ChatInputBar
        value={input}
        placeholder={config.branding.inputPlaceholder}
        disabled={typing}
        inputRef={inputRef}
        onChange={onInputChange}
        onSend={onSend}
      />
    </div>
  );
}
