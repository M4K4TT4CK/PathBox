import type { PointerEventHandler } from "react";
import type { FabPosition } from "../../hooks/useDraggableFab";

interface AssistantFABProps {
  open: boolean;
  idle: boolean;
  unread: boolean;
  name: string;
  tagline: string;
  onClick: () => void;
  /** null = FAB is at its default screen-edge position (never dragged, or reset). */
  position: FabPosition | null;
  isDragging: boolean;
  onPointerDown: PointerEventHandler<HTMLElement>;
  onResetPosition: () => void;
}

export function AssistantFAB({
  open,
  idle,
  unread,
  name,
  tagline,
  onClick,
  position,
  isDragging,
  onPointerDown,
  onResetPosition,
}: AssistantFABProps) {
  return (
    <button
      className={[
        "chatbot-fab",
        open ? "chatbot-fab-open" : "",
        // Suppress the idle center-bottom throb once the user has dragged
        // the FAB somewhere -- forcibly re-centering it during idle would
        // fight a deliberate placement.
        !open && idle && !position ? "chatbot-fab-throb chatbot-fab-ping" : "",
        isDragging ? "chatbot-fab-dragging" : "",
      ].filter(Boolean).join(" ")}
      style={position ? { right: position.right, bottom: position.bottom, left: "auto", transform: "none" } : undefined}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onDoubleClick={onResetPosition}
      title={open ? "Close assistant" : `Open ${name} (${tagline}) — drag to move, double-click to reset position`}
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
