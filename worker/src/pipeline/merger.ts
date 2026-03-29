import type { RawChartEntry } from '../fetchers/types.js';

type NormalizedEntry = RawChartEntry & {
  normalizedTitle: string;
  normalizedArtist: string;
};

export interface MergedEntry {
  title: string;
  artist: string;
  albumArt?: string;
  spotifyId?: string;
  appleId?: string;
  spotifyRank?: number;
  appleRank?: number;
  country: string;
}

/**
 * Spotify + Apple Music 결과를 병합.
 * 정규화된 제목+아티스트가 일치하면 같은 트랙으로 판단.
 */
export function merge(
  spotify: NormalizedEntry[],
  apple: NormalizedEntry[]
): MergedEntry[] {
  const merged = new Map<string, MergedEntry>();

  for (const entry of spotify) {
    const key = `${entry.normalizedTitle}__${entry.normalizedArtist}`;
    merged.set(key, {
      title: entry.title,
      artist: entry.artist,
      albumArt: entry.albumArt,
      spotifyId: entry.sourceTrackId,
      spotifyRank: entry.rank,
      country: entry.country,
    });
  }

  for (const entry of apple) {
    const key = `${entry.normalizedTitle}__${entry.normalizedArtist}`;
    const existing = merged.get(key);
    if (existing) {
      existing.appleId = entry.sourceTrackId;
      existing.appleRank = entry.rank;
      existing.albumArt = existing.albumArt ?? entry.albumArt;
    } else {
      merged.set(key, {
        title: entry.title,
        artist: entry.artist,
        albumArt: entry.albumArt,
        appleId: entry.sourceTrackId,
        appleRank: entry.rank,
        country: entry.country,
      });
    }
  }

  return Array.from(merged.values());
}
