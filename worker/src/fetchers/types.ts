/** Spotify 또는 Apple Music에서 수집한 원시 차트 항목 */
export interface RawChartEntry {
  source: 'spotify' | 'apple';
  country: string;       // ISO 3166-1 alpha-2 또는 'GLOBAL'
  rank: number;          // 1-based
  title: string;
  artist: string;
  albumArt?: string;
  sourceTrackId: string; // Spotify track ID 또는 Apple Music catalog ID
}
