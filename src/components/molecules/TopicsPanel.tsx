import type { CommandGroup } from "../../types";
import { Chip } from "../atoms/Chip";

interface TopicsPanelProps {
  commandGroups: CommandGroup[];
  onCommand: (cmd: string) => void;
}

export function TopicsPanel({ commandGroups, onCommand }: TopicsPanelProps) {
  return (
    <div className="chatbot-topics">
      {commandGroups.map((group) => (
        <div key={group.label} className="chatbot-topics-group">
          <div className="chatbot-topics-label">{group.label}</div>
          <div className="chatbot-topics-list">
            {group.commands.map((cmd) => (
              <Chip key={cmd} label={cmd} onClick={() => onCommand(cmd)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
