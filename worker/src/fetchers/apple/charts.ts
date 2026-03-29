import { appleGet } from './client.js';
import { transformAppleCharts } from './transform.js';
import type { RawChartEntry } from '../types.js';

export async function fetchAppleCharts(country: string): Promise<RawChartEntry[]> {
  const storefront = country === 'GLOBAL' ? 'us' : country.toLowerCase();

  const data = await appleGet<AppleChartsResponse>(
    `/v1/catalog/${storefront}/charts?types=songs&limit=50`
  );

  return transformAppleCharts(data, country);
}

interface AppleChartsResponse {
  results: {
    songs?: Array<{
      chart: string;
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
