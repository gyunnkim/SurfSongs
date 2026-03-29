import type { MergedEntry } from './merger.js';

export interface RankedEntry extends MergedEntry {
  unifiedScore: number;
  unifiedRank: number;
}

/**
 * 두 소스 순위를 동일 가중치(50:50)로 통합 점수 계산.
 * 등장하지 않은 소스는 51위로 처리 (Top 50 밖).
 * 낮은 점수 = 높은 순위.
 */
export function rank(entries: MergedEntry[]): RankedEntry[] {
  const scored = entries.map((entry) => ({
    ...entry,
    unifiedScore: (entry.spotifyRank ?? 51) * 0.5 + (entry.appleRank ?? 51) * 0.5,
    unifiedRank: 0, // 아래에서 채움
  }));

  scored.sort((a, b) => a.unifiedScore - b.unifiedScore);

  return scored.map((entry, index) => ({
    ...entry,
    unifiedRank: index + 1,
  }));
}
