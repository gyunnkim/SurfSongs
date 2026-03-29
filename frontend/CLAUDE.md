# frontend

Next.js App Router 기반 웹 앱. backend REST API에서 차트 데이터를 받아 국가별/글로벌 순위를 표시.

## 주요 페이지 구조

| 경로 | 파일 | 설명 |
|---|---|---|
| `/` | `src/app/page.tsx` | 지역 감지 후 `/charts/[country]` 리다이렉트 |
| `/charts/global` | `src/app/charts/global/page.tsx` | 글로벌 통합 순위 |
| `/charts/[country]` | `src/app/charts/[country]/page.tsx` | 국가별 순위 (예: `/charts/kr`) |

## 지역 감지 로직

1. `src/app/api/detect-region/route.ts` — Next.js Route Handler
   - `Accept-Language` 헤더 파싱 → ISO 국가코드 추출
   - CloudFront `CloudFront-Viewer-Country` 헤더도 우선 확인
2. `src/lib/region.ts` — 클라이언트 사이드 fallback
   - `navigator.language` (예: `"ko-KR"`) → `"KR"` 추출

## 데이터 패칭 전략

- **Server Component** + `fetch` with `next: { revalidate: 3600 }`
- ISR(Incremental Static Regeneration): 1시간마다 자동 갱신
- worker 실행 주기와 동기화

```typescript
// src/app/charts/[country]/page.tsx
const data = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/charts/${country}`, {
  next: { revalidate: 3600 },
});
```

## 주요 컴포넌트

| 컴포넌트 | 역할 |
|---|---|
| `ChartTable` | 순위 목록 전체 컨테이너 |
| `ChartRow` | 단일 곡 행 (순위, 앨범아트, 제목, 아티스트, 소스 뱃지) |
| `RankBadge` | 순위 숫자 + 등락 표시 |
| `SourceBadge` | Spotify/Apple Music 아이콘 뱃지 |
| `CountryPicker` | 국가 전환 드롭다운 |

## 컴포넌트 네이밍 규칙

- PascalCase 파일명
- `components/charts/` — 차트 전용 컴포넌트
- `components/ui/` — 범용 재사용 컴포넌트 (Button, Badge 등)
- `components/layout/` — Header, Footer

## 환경변수

```
NEXT_PUBLIC_API_URL=http://localhost:4000   # backend URL
```

## 로컬 실행

```bash
cd frontend
npm run dev    # http://localhost:3000
```

## 지원 국가 목록

`src/lib/constants.ts`의 `SUPPORTED_COUNTRIES` 배열을 기준으로 CountryPicker가 렌더링됨.
worker의 `countryMap.ts`와 반드시 동기화 유지.
