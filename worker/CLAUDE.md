# worker

Spotify + Apple Music에서 차트 데이터를 수집하고, 정규화·병합·랭킹 후 PostgreSQL에 저장하는 cron 프로세스.

## 역할 요약

```
scheduler (매시간) → pipeline → fetchers → pipeline/normalizer → merger → ranker → DB 저장
```

## 주요 파일

| 파일 | 역할 |
|---|---|
| `src/index.ts` | 진입점 — 스케줄러 시작 |
| `src/scheduler.ts` | node-cron으로 매시간 pipeline 실행 |
| `src/pipeline.ts` | 전체 흐름 오케스트레이션 |
| `src/fetchers/types.ts` | `RawChartEntry` — 두 소스의 공통 출력 타입 |
| `src/fetchers/spotify/` | Spotify Top 50 플레이리스트 수집 |
| `src/fetchers/apple/` | Apple Music Charts API 수집 |
| `src/pipeline/normalizer.ts` | 트랙명/아티스트명 정규화 |
| `src/pipeline/merger.ts` | 두 소스 중복 제거 (퍼지 매칭) |
| `src/pipeline/ranker.ts` | 통합 점수 계산 |

## 공통 타입: RawChartEntry

```typescript
interface RawChartEntry {
  source: 'spotify' | 'apple';
  country: string;       // ISO 3166-1 alpha-2 또는 'GLOBAL'
  rank: number;          // 1-based
  title: string;
  artist: string;
  albumArt?: string;
  sourceTrackId: string; // Spotify track ID 또는 Apple Music ID
}
```

## Spotify 인증

OAuth 2.0 Client Credentials Flow (사용자 로그인 불필요):

```bash
POST https://accounts.spotify.com/api/token
Authorization: Basic base64(CLIENT_ID:CLIENT_SECRET)
grant_type=client_credentials
```

토큰은 3600초 유효. `client.ts`에서 자동 갱신.

차트 수집 방식: `Top 50 - [Country]` 공개 플레이리스트의 트랙 목록을 Playlist API로 가져옴.
- 예: Top 50 - Korea 플레이리스트 ID → `GET /v1/playlists/{id}/tracks`

## Apple Music 인증

JWT (JSON Web Token) — 직접 서명 필요:

```
Header: { alg: "ES256", kid: APPLE_KEY_ID }
Payload: { iss: APPLE_TEAM_ID, iat: now, exp: now + 15777000 }
서명: APPLE_PRIVATE_KEY (.p8 파일의 EC 키)
```

`client.ts`에서 jsonwebtoken 라이브러리로 생성. 토큰 유효기간 최대 6개월.

차트 API: `GET https://api.music.apple.com/v1/catalog/{storefront}/charts`
- `?types=songs&limit=50` 파라미터 필요
- `storefront`는 ISO 국가코드 소문자 (예: `kr`, `us`)

## 랭킹 알고리즘

```typescript
// 두 소스 모두 없으면 51위 처리 (Top 50 밖)
const score = (spotifyRank ?? 51) * 0.5 + (appleRank ?? 51) * 0.5;
// 낮은 score = 높은 순위
```

## cron 스케줄

- 실행 주기: 매시간 정각 (`0 * * * *`)
- 국가별로 순차 실행 (API 쿼터 보호)
- 실패한 국가는 로그 후 다음 국가로 진행 (전체 파이프라인 중단 없음)

## API 쿼터 주의사항

| 소스 | 제한 | 주의 |
|---|---|---|
| Spotify | 분당 요청 제한 있음 | `utils/rateLimit.ts`로 관리 |
| Apple Music | 분당 3000 요청 | 국가가 많을수록 빠르게 소진 |

## 로컬 실행

```bash
cd worker
npm run dev      # ts-node로 직접 실행 (스케줄러 시작)
npm run once     # 스케줄 없이 파이프라인 1회 즉시 실행 (개발/테스트용)
```
