# SurfSongs TODO

목표: Spotify 차트 데이터를 수집 → DB 저장 → 웹에서 조회

---

## 이슈

High (즉시 수정 권장)       
- [ v ] N+1 DB 쓰기 루프 (worker/src/pipeline.ts) — 국가당 최대 100번의 순차적 DB 쓰기. Promise.all + $transaction으로 교체하면 대폭 개선됨
- [ v ] Upsert 묵시적 데이터 오염 (worker/src/pipeline.ts) — spotifyId와 appleId 둘 다 없을 때, appleMusicId: ''로 쿼리해 중복 Track 행이 조용히 생성됨
- [ v ] cors() 오리진 미제한 (backend/src/app.ts) — 모든 출처 허용 중. 운영 환경에서는 프론트엔드 도메인으로 제한 필요
- [ v ] 파이프라인 에러 미처리 (worker/src/scheduler.ts) — runPipeline() 에러를 catch 안 해서 프로세스가 조용히 종료될 수 있음

Medium
- [  ] 2번 쿼리 비트랜잭션 (backend/src/services/charts.service.ts) — snapshotDate 조회 후 entries 조회 사이에 파이프라인 쓰기가 끼어들 수 있음
- [  ] SpotifyPlaylistTracksResponse 중복 정의 — charts.ts와 transform.ts에 각각 정의됨
- [  ] Apple GLOBAL 폴백 미문서화 — 'GLOBAL' → 'us' 폴백이 설명 없이 코드에 숨겨져 있음
- [  ] 빈 응답 캐시 미적용 — 데이터 없는 국가 요청마다 매번 DB 쿼리 발생
- [  ] React key에 entry.rank 사용 (ChartTable.tsx) — 순위 변동 시 잘못된 DOM 재사용

Low
- [  ] detectRegionFromHeaders가 지원 국가 검증 없이 반환
- [  ] revalidate: 3600 중복 선언 (route segment + fetch 양쪽)
- [  ] worker/src/db.ts에 Next.js용 globalThis 패턴 불필요하게 사용
- [  ] SourceBadge.tsx 매직 문자 'S'/'A'         

---

## Phase 1: 환경 설정 (수동 — 터미널에서 직접 실행)

- [ ] 전체 의존성 설치
  ```bash
  npm install
  ```

- [ ] PostgreSQL 실행 (docker-compose)
  ```bash
  docker-compose up -d postgres
  ```

- [ ] DB 스키마 적용 (최초 1회)
  ```bash
  cd backend && npx prisma migrate dev --name init
  ```

---

## Phase 2: Worker 코드 구현 (dev-autopilot 위임 가능)

- [ ] `worker/src/utils/logger.ts` 생성
  - `info`, `warn`, `error` 메서드를 가진 간단한 콘솔 래퍼

- [ ] `worker/src/pipeline.ts` — Apple Music 실패 graceful 처리
  - 현재 `Promise.all`로 Spotify + Apple 동시 호출 → Apple 인증 없으면 전체 국가 실패
  - Apple Music 미설정 시 빈 배열 반환하도록 수정 (Spotify 단독 동작 가능하게)

- [ ] `worker/src/pipeline.ts` — DB 저장 로직 구현 (TODO 주석 위치)
  - `ranked` 배열을 순회하며 Prisma로 저장:
    1. `Track` upsert (spotifyId 기준, title/artist/albumArt 업데이트)
    2. `ChartEntry` create (country, unifiedRank, unifiedScore, spotifyRank, appleRank)
  - 한 국가 실패 시 다음 국가로 진행 (기존 try-catch 유지)

---

## Phase 3: 동작 확인 (수동 — 터미널에서 직접 실행)

- [ ] Worker 1회 실행 (데이터 수집 + DB 저장)
  ```bash
  cd worker && npm run once
  ```

- [ ] Backend 실행
  ```bash
  cd backend && npm run dev
  ```

- [ ] API 응답 확인
  ```bash
  curl http://localhost:4000/charts/KR
  ```

- [ ] Frontend 실행
  ```bash
  cd frontend && npm run dev
  ```

- [ ] 브라우저에서 확인: http://localhost:3000/charts/kr
