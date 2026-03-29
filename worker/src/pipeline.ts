import { fetchSpotifyCharts } from './fetchers/spotify/charts.js';
import { fetchAppleCharts } from './fetchers/apple/charts.js';
import { normalize } from './pipeline/normalizer.js';
import { merge } from './pipeline/merger.js';
import { rank } from './pipeline/ranker.js';
import { SUPPORTED_COUNTRIES } from './pipeline/countryMap.js';
import { prisma } from './db.js';
import { logger } from './utils/logger.js';

export async function runPipeline(): Promise<void> {
  for (const country of SUPPORTED_COUNTRIES) {
    try {
      logger.info(`[Pipeline] Processing country: ${country}`);

      // Apple Music 인증 미설정 시 빈 배열로 fallback (Spotify 단독 동작)
      const [spotifyRaw, appleRaw] = await Promise.all([
        fetchSpotifyCharts(country),
        fetchAppleCharts(country).catch((err) => {
          logger.warn(`[Pipeline] Apple Music skipped for ${country}: ${err.message}`);
          return [];
        }),
      ]);

      const spotifyNorm = spotifyRaw.map(normalize);
      const appleNorm = appleRaw.map(normalize);

      const merged = merge(spotifyNorm, appleNorm);
      const ranked = rank(merged);

      // DB 저장 — 두 소스 ID가 모두 없는 항목은 저장 불가이므로 건너뜀
      const validEntries = ranked.filter((entry) => {
        if (!entry.spotifyId && !entry.appleId) {
          logger.warn(
            `[Pipeline] ${country}: skipping entry with no source ID — "${entry.title}" by ${entry.artist}`,
          );
          return false;
        }
        return true;
      });

      // Track upsert와 ChartEntry 생성을 단일 인터랙티브 트랜잭션으로 원자적 실행
      await prisma.$transaction(async (tx) => {
        const tracks = await Promise.all(
          validEntries.map((entry) =>
            tx.track.upsert({
              where: entry.spotifyId
                ? { spotifyId: entry.spotifyId }
                : { appleMusicId: entry.appleId as string },
              update: {
                title: entry.title,
                artist: entry.artist,
                ...(entry.albumArt && { albumArt: entry.albumArt }),
                ...(entry.appleId && { appleMusicId: entry.appleId }),
              },
              create: {
                title: entry.title,
                artist: entry.artist,
                albumArt: entry.albumArt,
                spotifyId: entry.spotifyId,
                appleMusicId: entry.appleId,
              },
            }),
          ),
        );

        await Promise.all(
          tracks.map((track, i) => {
            const entry = validEntries[i];
            return tx.chartEntry.create({
              data: {
                trackId: track.id,
                country,
                unifiedRank: entry.unifiedRank,
                unifiedScore: entry.unifiedScore,
                spotifyRank: entry.spotifyRank ?? null,
                appleRank: entry.appleRank ?? null,
              },
            });
          }),
        );
      });

      logger.info(`[Pipeline] ${country}: ${ranked.length} tracks saved`);
    } catch (err) {
      logger.error(`[Pipeline] Failed for ${country}:`, err);
      // 개별 국가 실패는 전체 파이프라인을 중단하지 않음
    }
  }
}

// 직접 실행 시 (npm run once)
runPipeline()
  .then(() => {
    logger.info('[Pipeline] Done.');
    process.exit(0);
  })
  .catch((err) => {
    logger.error('[Pipeline] Fatal error:', err);
    process.exit(1);
  });
