import cron from 'node-cron';
import { runPipeline } from './pipeline.js';
import { logger } from './utils/logger.js';

export function startScheduler(): void {
  logger.info('[Scheduler] Pipeline scheduled: every hour at :00');

  // 매시간 정각 실행
  cron.schedule('0 * * * *', () => {
    logger.info(`[Scheduler] Running pipeline at ${new Date().toISOString()}`);
    runPipeline().catch((err) => {
      logger.error('[Scheduler] Unhandled pipeline error:', err);
    });
  });
}
