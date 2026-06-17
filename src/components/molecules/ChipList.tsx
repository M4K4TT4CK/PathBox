import { Chip } from "../atoms/Chip";

interface ChipListProps {
  chips: string[];
  onSelect: (chip: string) => void;
}

export function ChipList({ chips, onSelect }: ChipListProps) {
  if (!chips.length) return null;
  return (
    <div className="chatbot-chips">
      {chips.map((chip) => (
        <Chip key={chip} label={chip} onClick={() => onSelect(chip)} />
      ))}
    </div>
  );
}
