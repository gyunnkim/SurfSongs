import { ChartRow } from './ChartRow';

interface ChartEntry {
  rank: number;
  title: string;
  artist: string;
  albumArt?: string | null;
  spotifyRank?: number | null;
  appleRank?: number | null;
}

interface ChartTableProps {
  entries: ChartEntry[];
}

export function ChartTable({ entries }: ChartTableProps) {
  if (entries.length === 0) {
    return <p className="text-gray-400">차트 데이터가 없습니다.</p>;
  }

  return (
    <div className="divide-y divide-gray-800">
      {entries.map((entry) => (
        <ChartRow key={entry.rank} entry={entry} />
      ))}
    </div>
  );
}
