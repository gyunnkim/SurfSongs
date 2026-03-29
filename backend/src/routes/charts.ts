import { Router } from 'express';
import { getCharts } from '../services/charts.service.js';

export const chartsRouter = Router();

// GET /charts/global
chartsRouter.get('/global', async (_req, res, next) => {
  try {
    const data = await getCharts('GLOBAL');
    res.set('Cache-Control', 'public, max-age=3600');
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /charts/:country (예: /charts/KR)
chartsRouter.get('/:country', async (req, res, next) => {
  try {
    const country = req.params.country.toUpperCase();
    const data = await getCharts(country);
    res.set('Cache-Control', 'public, max-age=3600');
    res.json(data);
  } catch (err) {
    next(err);
  }
});
