import type { RawChartEntry } from '../fetchers/types.js';

/**
 * 트랙명/아티스트명을 정규화하여 두 소스 간 매칭 정확도를 높임.
 * - 소문자 변환
 * - 괄호 내용 제거 (feat., remaster, remix 등)
 * - 특수문자 제거
 * - 앞뒤 공백 제거
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\(.*?\)/g, '')   // (feat. xxx), (Remastered) 등 제거
    .replace(/\[.*?\]/g, '')   // [Deluxe Edition] 등 제거
    .replace(/[^a-z0-9가-힣\s]/g, '') // 특수문자 제거 (한글 포함)
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalize(entry: RawChartEntry): RawChartEntry & {
  normalizedTitle: string;
  normalizedArtist: string;
} {
  return {
    ...entry,
    normalizedTitle: normalizeText(entry.title),
    normalizedArtist: normalizeText(entry.artist),
  };
}
