import { useEffect, useRef, type CSSProperties, type PointerEventHandler, type RefObject } from "react";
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
  /** Inline right/bottom/left overrides when the FAB has been dragged; {} otherwise. */
  positionStyle: CSSProperties;
  /** Inline width/height/maxWidth/maxHeight overrides when the panel has been resized; {} otherwise. */
  sizeStyle: CSSProperties;
  hasCustomSize: boolean;
  onResizeHandlePointerDown: PointerEventHandler<HTMLElement>;
  onResetSize: () => void;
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
  positionStyle,
  sizeStyle,
  hasCustomSize,
  onResizeHandlePointerDown,
  onResetSize,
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
        // Custom-resized panels manage their own height directly (via
        // sizeStyle) rather than through the expanded/collapsed max-height
        // presets.
        expanded && !hasCustomSize ? "chatbot-panel-expanded" : "",
      ].filter(Boolean).join(" ")}
      style={{ ...positionStyle, ...sizeStyle }}
      role="dialog"
      aria-label={`${config.branding.name} ${config.branding.tagline}`}
    >
      <div
        className="chatbot-resize-handle"
        onPointerDown={onResizeHandlePointerDown}
        onDoubleClick={onResetSize}
        title="Drag to resize, double-click to reset"
        aria-hidden="true"
      />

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
