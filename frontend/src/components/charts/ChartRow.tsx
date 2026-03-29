import Image from 'next/image';
import { SourceBadge } from './SourceBadge';

interface ChartEntry {
  rank: number;
  title: string;
  artist: string;
  albumArt?: string | null;
  spotifyRank?: number | null;
  appleRank?: number | null;
}

export function ChartRow({ entry }: { entry: ChartEntry }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <span className="w-8 text-right text-gray-400 text-sm font-mono">
        {entry.rank}
      </span>

      {entry.albumArt ? (
        <Image
          src={entry.albumArt}
          alt={`${entry.title} 앨범 아트`}
          width={48}
          height={48}
          className="rounded"
        />
      ) : (
        <div className="w-12 h-12 bg-gray-800 rounded" />
      )}

      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{entry.title}</p>
        <p className="text-sm text-gray-400 truncate">{entry.artist}</p>
      </div>

      <div className="flex gap-1 flex-shrink-0">
        {entry.spotifyRank != null && <SourceBadge source="spotify" rank={entry.spotifyRank} />}
        {entry.appleRank != null && <SourceBadge source="apple" rank={entry.appleRank} />}
      </div>
    </div>
  );
}
