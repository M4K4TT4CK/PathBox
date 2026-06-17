interface CopyButtonProps {
  done: boolean;
  onClick: () => void;
}

export function CopyButton({ done, onClick }: CopyButtonProps) {
  return (
    <button
      className={`chatbot-copy-btn${done ? " chatbot-copy-btn-done" : ""}`}
      onClick={onClick}
      title="Copy message"
      aria-label="Copy message"
    >
      {done ? (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8l4 4 8-8" />
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="5" width="9" height="9" rx="1.5" />
          <path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5" />
        </svg>
      )}
    </button>
  );
}
