import type { ReactNode } from "react";

interface IconButtonProps {
  title: string;
  ariaLabel: string;
  ariaPressed?: boolean;
  pill?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function IconButton({ title, ariaLabel, ariaPressed, pill, onClick, children }: IconButtonProps) {
  return (
    <button
      className={["chatbot-close-btn", pill ? "chatbot-pill-btn" : ""].filter(Boolean).join(" ")}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
    >
      {children}
    </button>
  );
}
