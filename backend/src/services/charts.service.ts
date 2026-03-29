import { prisma } from '../db.js';

interface ChartResponse {
  country: string;
  updatedAt: string;
  charts: Array<{
    rank: number;
    title: string;
    artist: string;
    albumArt?: string | null;
    spotifyRank?: number | null;
    appleRank?: number | null;
    unifiedScore: number;
  }>;
}

// 인메모리 TTL 캐시 (1시간)
const cache = new Map<string, { data: ChartResponse; expiresAt: number }>();
const CACHE_TTL_MS = 3600 * 1000;

export async function getCharts(country: string): Promise<ChartResponse> {
  const cached = cache.get(country);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  // 가장 최근 스냅샷 날짜 조회
  const latest = await prisma.chartEntry.findFirst({
    where: { country },
    orderBy: { snapshotDate: 'desc' },
    select: { snapshotDate: true },
  });

  if (!latest) {
    return { country, updatedAt: new Date().toISOString(), charts: [] };
  }

  const entries = await prisma.chartEntry.findMany({
    where: { country, snapshotDate: latest.snapshotDate },
    orderBy: { unifiedRank: 'asc' },
    take: 50,
    include: { track: true },
  });

  const data: ChartResponse = {
    country,
    updatedAt: latest.snapshotDate.toISOString(),
    charts: entries.map((entry) => ({
      rank: entry.unifiedRank,
      title: entry.track.title,
      artist: entry.track.artist,
      albumArt: entry.track.albumArt,
      spotifyRank: entry.spotifyRank,
      appleRank: entry.appleRank,
      unifiedScore: entry.unifiedScore,
    })),
  };

  cache.set(country, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  return data;
}
