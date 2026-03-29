import { spotifyGet } from './client.js';
import { transformSpotifyPlaylist } from './transform.js';
import type { RawChartEntry } from '../types.js';

/**
 * 국가별 "Top 50" 공개 플레이리스트 ID 매핑
 * https://developer.spotify.com 에서 플레이리스트 검색으로 확인 가능
 */
const TOP50_PLAYLIST_IDS: Record<string, string> = {
  GLOBAL: '37i9dQZEVXbMDoHDwVN2tF',
  KR: '37i9dQZEVXbNxXF4SkHj9F',
  US: '37i9dQZEVXbLRQDuF5jeBp',
  JP: '37i9dQZEVXbKXQ4mDTEBXq',
  GB: '37i9dQZEVXbLnolsZ8PSNw',
  // 필요 시 countryMap.ts 의 SUPPORTED_COUNTRIES 와 맞춰서 추가
};

export async function fetchSpotifyCharts(country: string): Promise<RawChartEntry[]> {
  const playlistId = TOP50_PLAYLIST_IDS[country];
  if (!playlistId) {
    console.warn(`[Spotify] No playlist ID for country: ${country}`);
    return [];
  }

  const data = await spotifyGet<SpotifyPlaylistTracksResponse>(
    `/playlists/${playlistId}/tracks?limit=50&fields=items(track(id,name,artists,album(images)))`
  );

  return transformSpotifyPlaylist(data, country);
}

interface SpotifyPlaylistTracksResponse {
  items: Array<{
    track: {
      id: string;
      name: string;
      artists: Array<{ name: string }>;
      album: { images: Array<{ url: string }> };
    } | null;
  }>;
}
