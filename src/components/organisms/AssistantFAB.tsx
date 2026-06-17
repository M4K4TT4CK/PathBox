interface AssistantFABProps {
  open: boolean;
  idle: boolean;
  unread: boolean;
  name: string;
  tagline: string;
  onClick: () => void;
}

export function AssistantFAB({ open, idle, unread, name, tagline, onClick }: AssistantFABProps) {
  return (
    <button
      className={[
        "chatbot-fab",
        open ? "chatbot-fab-open" : "",
        !open && idle ? "chatbot-fab-throb chatbot-fab-ping" : "",
      ].filter(Boolean).join(" ")}
      onClick={onClick}
      title={open ? "Close assistant" : `Open ${name} (${tagline})`}
      aria-label={open ? "Close assistant" : `Open ${name} (${tagline})`}
    >
      {open ? (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 4l12 12M16 4L4 16" />
        </svg>
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      )}
      {!open && unread && <span className="chatbot-fab-badge" aria-hidden="true" />}
    </button>
  );
}
