# SurfSongs

Spotify + Apple Music 공식 API를 통합한 국가별/글로벌 음악 순위 웹사이트.
사용자 OS 지역을 기본값으로 감지하여 해당 국가 차트를 보여주고, 글로벌 통합 순위도 제공한다.

## 프로젝트 구조

| 디렉토리 | 역할 |
|---|---|
| `worker/` | Spotify + Apple Music API 수집 → 정규화 → 랭킹 → DB 저장 (매시간 cron) |
| `backend/` | PostgreSQL 데이터를 REST API로 제공 (읽기 전용) |
| `frontend/` | Next.js 웹 앱 — 국가별/글로벌 차트 시각화 |
| `.github/` | GitHub Actions CI/CD, Docker, AWS 배포 설정 |

## 기술 스택

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Database**: PostgreSQL
- **배포**: AWS ECS + RDS + CloudFront
- **패키지 관리**: npm workspaces (모노레포)

## 데이터 소스

| 소스 | API | 인증 | 비용 |
|---|---|---|---|
| Spotify | Web API — Top 50 플레이리스트 | OAuth 2.0 Client Credentials | 무료 |
| Apple Music | `/v1/catalog/{storefront}/charts` | JWT (Apple Developer Program) | $99/년 |

## 데이터 흐름

```
[Spotify Web API]  [Apple Music API]
        │                  │
        └────────┬──────────┘
                 ▼
         worker/fetchers/        RawChartEntry[]
                 │
                 ▼
         worker/pipeline/        normalize → merge → rank
                 │               (Prisma로 PostgreSQL에 직접 저장)
                 ▼
          PostgreSQL (RDS)
                 │
                 ▼
            backend/             GET /charts/:country
                 │               GET /charts/global
                 ▼
            frontend/            ISR revalidate: 3600 (1시간 캐시)
                 │
                 ▼
           사용자 브라우저
```

## 개발 시작

```bash
# 1. 환경변수 설정
cp .env.example .env

# 2. 전체 의존성 설치 (모든 workspace 포함)
npm install

# 3. 로컬 개발 환경 시작 (PostgreSQL + backend + frontend)
docker-compose up

# 4. DB 스키마 적용 (최초 1회)
cd backend && npx prisma migrate dev
```

## 주요 명령어

```bash
npm run typecheck    # 전체 TypeScript 타입 검사
npm run lint         # 전체 ESLint 검사
npm run test         # 전체 테스트 실행
```

## 주요 환경변수

| 변수 | 설명 | 필요 모듈 |
|---|---|---|
| `SPOTIFY_CLIENT_ID` | Spotify API 클라이언트 ID | worker |
| `SPOTIFY_CLIENT_SECRET` | Spotify API 클라이언트 시크릿 | worker |
| `APPLE_TEAM_ID` | Apple Developer Team ID | worker |
| `APPLE_KEY_ID` | MusicKit 키 ID | worker |
| `APPLE_PRIVATE_KEY` | .p8 파일 내용 (줄바꿈 `\n` 처리) | worker |
| `DATABASE_URL` | PostgreSQL 연결 문자열 | worker, backend |
| `NEXT_PUBLIC_API_URL` | frontend가 호출할 backend URL | frontend |
| `PORT` | backend 서버 포트 (기본: 4000) | backend |

## 국가 코드

차트는 ISO 3166-1 alpha-2 코드로 구분된다. 특수값 `GLOBAL`은 전체 통합 순위를 의미한다.
지원 국가 목록은 `frontend/src/lib/constants.ts` 참고.

## 랭킹 알고리즘

두 소스의 순위를 동일 가중치로 통합:
- `unifiedScore = (spotifyRank ?? 51) * 0.5 + (appleRank ?? 51) * 0.5`
- 두 소스 모두에 등장한 곡이 한 소스만 등장한 곡보다 높은 점수를 받음
- 낮은 점수가 높은 순위 (1등 = 가장 낮은 score)      