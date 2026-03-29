interface SourceBadgeProps {
  source: 'spotify' | 'apple';
  rank: number;
}

export function SourceBadge({ source, rank }: SourceBadgeProps) {
  const label = source === 'spotify' ? 'S' : 'A';
  const color =
    source === 'spotify'
      ? 'bg-green-900 text-green-300'
      : 'bg-pink-900 text-pink-300';

  return (
    <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${color}`}>
      {label}{rank}
    </span>
  );
}
