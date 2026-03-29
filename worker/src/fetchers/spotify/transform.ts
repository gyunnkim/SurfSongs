import type { RawChartEntry } from '../types.js';

interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: { images: Array<{ url: string }> };
}

interface SpotifyPlaylistTracksResponse {
  items: Array<{ track: SpotifyTrack | null }>;
}

export function transformSpotifyPlaylist(
  data: SpotifyPlaylistTracksResponse,
  country: string
): RawChartEntry[] {
  return data.items
    .filter((item) => item.track !== null)
    .map((item, index) => {
      const track = item.track!;
      return {
        source: 'spotify' as const,
        country,
        rank: index + 1,
        title: track.name,
        artist: track.artists.map((a) => a.name).join(', '),
        albumArt: track.album.images[0]?.url,
        sourceTrackId: track.id,
      };
    });
}
