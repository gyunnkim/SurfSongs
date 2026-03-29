/**
 * 지원 국가 목록 — worker/src/pipeline/countryMap.ts 와 반드시 동기화 유지
 */
export const SUPPORTED_COUNTRIES = [
  'KR', 'US', 'JP', 'GB', 'DE', 'FR', 'AU', 'CA', 'BR', 'MX',
] as const;

export const COUNTRY_NAMES: Record<string, string> = {
  GLOBAL: '글로벌',
  KR: '대한민국',
  US: '미국',
  JP: '일본',
  GB: '영국',
  DE: '독일',
  FR: '프랑스',
  AU: '호주',
  CA: '캐나다',
  BR: '브라질',
  MX: '멕시코',
};
