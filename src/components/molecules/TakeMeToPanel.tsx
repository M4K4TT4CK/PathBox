import { Chip } from "../atoms/Chip";

interface TakeMeToPanelProps {
  destinations: { screen: string; label: string }[];
  onNavigate: (screen: string) => void;
}

export function TakeMeToPanel({ destinations, onNavigate }: TakeMeToPanelProps) {
  return (
    <div className="chatbot-topics">
      <div className="chatbot-topics-label">Jump to a screen</div>
      <div className="chatbot-topics-list">
        {destinations.map((dest) => (
          <Chip key={dest.screen} label={dest.label} onClick={() => onNavigate(dest.screen)} />
        ))}
      </div>
    </div>
  );
}
