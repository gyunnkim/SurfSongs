# .github

GitHub Actions CI/CD 워크플로우, Docker 빌드 설정, AWS 배포 스크립트 모음.

## 워크플로우 개요

| 파일 | 트리거 | 동작 |
|---|---|---|
| `workflows/ci.yml` | PR 생성/업데이트 | lint + typecheck + test 전체 실행 |
| `workflows/cd-staging.yml` | `main` 브랜치 push | 스테이징 ECS 배포 |
| `workflows/cd-production.yml` | `v*` 태그 push | 프로덕션 ECS 배포 |

## Docker 빌드

각 서비스별 Dockerfile은 `docker/` 디렉토리에 위치:

```bash
# 로컬에서 개별 이미지 빌드
docker build -f .github/docker/backend.Dockerfile -t surfsongs-backend .
docker build -f .github/docker/worker.Dockerfile -t surfsongs-worker .
docker build -f .github/docker/frontend.Dockerfile -t surfsongs-frontend .
```

모든 Dockerfile은 **멀티스테이지 빌드** 사용:
- `builder` 단계: TypeScript 컴파일
- `runner` 단계: 프로덕션 의존성만 포함

## AWS 배포 구조

```
CloudFront (CDN)
  ├── /api/*  → ALB → ECS: backend 서비스
  └── /*      → ECS: frontend 서비스 (Next.js)

ECS Scheduled Task (매시간):
  └── worker 컨테이너 → RDS PostgreSQL

RDS PostgreSQL (프라이빗 서브넷)
  └── backend + worker만 접근 가능

Secrets Manager:
  └── SPOTIFY_CLIENT_SECRET, APPLE_PRIVATE_KEY, DATABASE_URL
      → ECS 태스크 정의에서 환경변수로 주입
```

## 배포 절차 (수동)

```bash
# 1. ECR에 이미지 푸시
./scripts/deploy.sh

# 2. DB 마이그레이션 (스키마 변경 시)
./scripts/migrate.sh

# 3. 초기 데이터 시드 (최초 1회)
./scripts/seed.sh
```

## GitHub Secrets 설정 필요

| Secret 이름 | 설명 |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWS IAM 키 |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM 시크릿 |
| `AWS_REGION` | 배포 리전 (예: ap-northeast-2) |
| `ECR_REGISTRY` | ECR 레지스트리 URL |
| `SPOTIFY_CLIENT_SECRET` | Spotify API 시크릿 |
| `APPLE_PRIVATE_KEY` | Apple Music .p8 키 내용 |
| `DATABASE_URL` | RDS 연결 문자열 |

## ECS 태스크 정의

`aws/ecs/` 디렉토리의 JSON 파일을 수정 후 AWS 콘솔 또는 CLI로 등록:

```bash
aws ecs register-task-definition --cli-input-json file://aws/ecs/task-definition-backend.json
```
