import express from 'express';
import cors from 'cors';
import { chartsRouter } from './routes/charts.js';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';
import { config } from './config.js';

export function createApp() {
  const app = express();

  const allowedOrigin = config.ALLOWED_ORIGIN ?? 'http://localhost:3000';
  app.use(
    cors({
      origin: allowedOrigin,
      methods: ['GET'],
      optionsSuccessStatus: 200,
    }),
  );
  app.use(express.json());

  app.use('/health', healthRouter);
  app.use('/charts', chartsRouter);

  app.use(errorHandler);

  return app;
}
