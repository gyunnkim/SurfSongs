# backend

PostgreSQL에 저장된 차트 데이터를 REST API로 제공하는 Express 서버. **읽기 전용** — 데이터 쓰기는 worker가 담당.

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|---|---|---|
| `GET` | `/health` | 서버 상태 확인 |
| `GET` | `/charts/global` | 글로벌 통합 순위 (상위 50개) |
| `GET` | `/charts/:country` | 국가별 순위 (예: `/charts/KR`) |
| `GET` | `/tracks/:id` | 특정 트랙 상세 정보 |

### 쿼리 파라미터

- `limit` (기본: 50, 최대: 100) — 반환할 항목 수
- `date` (기본: 오늘) — 특정 날짜 차트 조회 (YYYY-MM-DD)

### 응답 예시

```json
{
  "country": "KR",
  "updatedAt": "2026-03-29T00:00:00Z",
  "charts": [
    {
      "rank": 1,
      "title": "APT.",
      "artist": "ROSE, Bruno Mars",
      "albumArt": "https://...",
      "spotifyRank": 1,
      "appleRank": 2,
      "unifiedScore": 1.5
    }
  ]
}
```

## Prisma 주요 명령어

```bash
# 스키마 변경 후 마이그레이션 생성 (개발)
cd backend && npx prisma migrate dev --name <변경내용>

# 프로덕션 마이그레이션 적용
npx prisma migrate deploy

# Prisma Client 재생성 (schema.prisma 수정 후)
npx prisma generate

# DB 데이터 확인 (GUI)
npx prisma studio
```

## 주요 파일

| 파일 | 역할 |
|---|---|
| `prisma/schema.prisma` | DB 스키마 — Track, ChartEntry 모델 |
| `src/app.ts` | Express 앱 팩토리 (미들웨어, 라우터 등록) |
| `src/db.ts` | PrismaClient 싱글톤 |
| `src/config.ts` | 환경변수 타입 검증 (zod) |
| `src/routes/charts.ts` | 차트 API 라우터 |
| `src/services/charts.service.ts` | DB 쿼리 + 인메모리 캐시 |

## 캐시 전략

- **HTTP Cache-Control**: `max-age=3600` — 브라우저/CDN 1시간 캐시
- **인메모리 TTL**: 서버 메모리에 결과 캐시, worker 실행 주기(1시간)와 맞춤
- Redis는 현재 미사용 (트래픽 증가 시 추가 고려)

## 로컬 실행

```bash
cd backend
npm run dev    # ts-node-dev로 핫리로드
```

## DB 스키마 핵심 인덱스

`ChartEntry` 테이블의 `@@index([country, snapshotDate])` 인덱스가 핵심.
주요 쿼리 패턴 `WHERE country = 'KR' ORDER BY snapshotDate DESC`를 커버함.
