import type { RawChartEntry } from '../types.js';

interface AppleChartsResponse {
  results: {
    songs?: Array<{
      data: Array<{
        id: string;
        attributes: {
          name: string;
          artistName: string;
          artwork: { url: string };
        };
      }>;
    }>;
  };
}

export function transformAppleCharts(
  data: AppleChartsResponse,
  country: string
): RawChartEntry[] {
  const songs = data.results.songs?.[0]?.data ?? [];

  return songs.map((song, index) => ({
    source: 'apple' as const,
    country,
    rank: index + 1,
    title: song.attributes.name,
    artist: song.attributes.artistName,
    albumArt: song.attributes.artwork.url
      .replace('{w}', '300')
      .replace('{h}', '300'),
    sourceTrackId: song.id,
  }));
}
