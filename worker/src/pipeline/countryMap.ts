/** worker가 매시간 처리할 국가 목록 (ISO 3166-1 alpha-2) */
export const SUPPORTED_COUNTRIES = [
  'GLOBAL',
  'KR', // 대한민국
  'US', // 미국
  'JP', // 일본
  'GB', // 영국
  'DE', // 독일
  'FR', // 프랑스
  'AU', // 호주
  'CA', // 캐나다
  'BR', // 브라질
  'MX', // 멕시코
] as const;

export type CountryCode = typeof SUPPORTED_COUNTRIES[number];
