import type { AssistantConfig } from "../../types";
import { IconButton } from "../atoms/IconButton";

interface PanelHeaderProps {
  branding: AssistantConfig["branding"];
  soundEnabled: boolean;
  expanded: boolean;
  showTakeMeTo: boolean;
  showTopics: boolean;
  walkthroughEnabled: boolean;
  hasWalkthrough: boolean;
  onClose: () => void;
  onToggleSound: () => void;
  onToggleExpand: () => void;
  onToggleWalkthrough: () => void;
  onToggleTakeMeTo: () => void;
  onToggleTopics: () => void;
}

export function PanelHeader({
  branding,
  soundEnabled,
  expanded,
  showTakeMeTo,
  showTopics,
  walkthroughEnabled,
  hasWalkthrough,
  onClose,
  onToggleSound,
  onToggleExpand,
  onToggleWalkthrough,
  onToggleTakeMeTo,
  onToggleTopics,
}: PanelHeaderProps) {
  return (
    <div className="chatbot-header">
      <div className="chatbot-header-top">
        <div className="chatbot-header-info">
          <span className="chatbot-header-dot" />
          <span className="chatbot-header-title">{branding.name}</span>
        </div>
        <div className="chatbot-header-actions">
          <IconButton
            title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
            ariaLabel={soundEnabled ? "Mute sounds" : "Unmute sounds"}
            ariaPressed={!soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 6v4h2.6L7 13V3L3.6 6H1z" fill="currentColor" stroke="none" />
                <path d="M10 5.5a4 4 0 010 5" />
                <path d="M12 3.5a7 7 0 010 9" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 6v4h2.6L7 13V3L3.6 6H1z" fill="currentColor" stroke="none" />
                <path d="M10.5 5.5l4 4M14.5 5.5l-4 4" />
              </svg>
            )}
          </IconButton>
          <IconButton
            title={expanded ? "Collapse panel" : "Expand panel"}
            ariaLabel={expanded ? "Collapse panel" : "Expand panel"}
            ariaPressed={expanded}
            onClick={onToggleExpand}
          >
            {expanded ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 6l5 5 5-5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 10l5-5 5 5" />
              </svg>
            )}
          </IconButton>
          {hasWalkthrough && (
            <IconButton
              pill
              title={walkthroughEnabled ? "Turn off the guided walkthrough" : "Turn on the guided walkthrough"}
              ariaLabel={walkthroughEnabled ? "Turn off the guided walkthrough" : "Turn on the guided walkthrough"}
              ariaPressed={walkthroughEnabled}
              onClick={onToggleWalkthrough}
            >
              {walkthroughEnabled ? "Walkthrough: On" : "Walkthrough: Off"}
            </IconButton>
          )}
          <IconButton pill title="Jump to a screen" ariaLabel="Take me to" onClick={onToggleTakeMeTo}>
            {showTakeMeTo ? "✕ Take Me To" : "Take Me To ▾"}
          </IconButton>
          <IconButton pill title="Browse topics" ariaLabel="Browse topics" onClick={onToggleTopics}>
            {showTopics ? "✕ Topics" : "Topics ▾"}
          </IconButton>
          <IconButton title="Close" ariaLabel="Close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M2 2l12 12M14 2L2 14" />
            </svg>
          </IconButton>
        </div>
      </div>
      <div className="chatbot-header-sub">
        {branding.tagline}
        {branding.subtitle ? ` · ${branding.subtitle}` : ""}
      </div>
    </div>
  );
}
