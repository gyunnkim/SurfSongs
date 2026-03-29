import type { ReadonlyHeaders } from 'next/dist/server/web/spec-extension/adapters/headers';

/**
 * 서버 사이드: Next.js headers()에서 국가코드 감지
 * 우선순위: CloudFront 헤더 > Accept-Language
 */
export function detectRegionFromHeaders(headersList: ReadonlyHeaders): string {
  // AWS CloudFront가 주입하는 geo 헤더 (프로덕션)
  const cfCountry = headersList.get('cloudfront-viewer-country');
  if (cfCountry) return cfCountry.toUpperCase();

  // Accept-Language 파싱 (예: "ko-KR,ko;q=0.9,en;q=0.8" → "KR")
  const acceptLanguage = headersList.get('accept-language') ?? '';
  const match = acceptLanguage.match(/[a-zA-Z]{2}-([a-zA-Z]{2})/);
  if (match?.[1]) return match[1].toUpperCase();

  return 'GLOBAL';
}

/**
 * 클라이언트 사이드: navigator.language에서 국가코드 감지
 */
export function detectRegionFromBrowser(): string {
  if (typeof window === 'undefined') return 'GLOBAL';
  const lang = navigator.language; // 예: "ko-KR"
  const match = lang.match(/[a-zA-Z]{2}-([a-zA-Z]{2})/);
  return match?.[1]?.toUpperCase() ?? 'GLOBAL';
}
