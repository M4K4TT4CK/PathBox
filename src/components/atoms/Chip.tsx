interface ChipProps {
  label: string;
  onClick: () => void;
}

export function Chip({ label, onClick }: ChipProps) {
  return (
    <button className="chatbot-chip" onClick={onClick}>
      {label}
    </button>
  );
}
