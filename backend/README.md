# DangNote API (혈당/식단 기록 백엔드)

Java 17, Spring Boot 3.3, Spring Data JPA, MySQL 8.0

## 실행 방법

1. 데이터베이스와 테이블 생성

```powershell
mysql -u root -p -e "source db/schema.sql"
```

2. 환경변수 설정 후 실행 (PowerShell)

```powershell
$env:DB_USERNAME = "root"; $env:DB_PASSWORD = "비밀번호"; mvn spring-boot:run
```

### 이 PC의 로컬 개발 환경

이 PC는 MariaDB가 3306, 3307 포트를 쓰고 있어서, 설치된 MySQL 8.0 프로그램으로 별도 인스턴스를 3308 포트에 띄워 사용한다.

| 항목 | 값 |
| --- | --- |
| MySQL 데이터/설정 | `C:\Users\user\dangnote-mysql` (`my.ini`, 127.0.0.1 전용) |
| 백엔드 DB 계정 | `dangnote` (비밀번호는 `.env.local`, git 제외) |
| MySQL 실행 | `powershell -ExecutionPolicy Bypass -File .\db\start-local-mysql.ps1` |
| 백엔드 실행 | `powershell -ExecutionPolicy Bypass -File .\run-local.ps1` |

경로에 한글(바탕 화면)이 있으면 `mvn spring-boot:run`이 메인 클래스를 찾지 못하므로, `run-local.ps1`은 jar를 빌드해 `java -jar`로 실행한다.

| 환경변수 | 기본값 | 설명 |
| --- | --- | --- |
| DB_HOST | localhost | MySQL 호스트 |
| DB_PORT | 3306 | MySQL 포트 |
| DB_NAME | glucose_diet_db | 데이터베이스 이름 |
| DB_USERNAME | (필수) | 접속 계정 |
| DB_PASSWORD | (필수) | 접속 비밀번호 |
| CORS_ALLOWED_ORIGINS | http://localhost:5173 | 허용 오리진 (쉼표 구분) |
| DEV_SEED_ENABLED | true | 샘플 데이터 API 활성화 여부 (운영에서는 false 권장) |
| SERVER_ADDRESS | 127.0.0.1 | 서버가 받을 주소. 기본은 이 PC에서만 접속 가능, 배포 시 0.0.0.0 |
| AUTH_MAX_ATTEMPTS | 5 | 비밀번호 연속 실패 허용 횟수 |
| AUTH_LOCK_MINUTES | 10 | 잠금 시간 (분) |
| AUTH_SESSION_DAYS | 30 | 로그인 유지 기간 (일, 사용할수록 연장) |

### 회원 기능 이전 DB 갱신

```powershell
mysql -u root -p < db/migrations/V2__members.sql
```

주인이 없는 기존 기록은 삭제된다. 실제 기록이 있다면 먼저 백업한다.

## 인증

- 가입하면 서버가 고유번호(`DN-XXXX-XXXX`, 헷갈리는 0/1/I/O 제외 32종 문자 8자리)를 발급한다.
- 로그인에 성공하면 토큰을 돌려주며, 이후 요청은 `Authorization: Bearer <토큰>` 헤더가 필요하다. 없거나 만료되면 401.
- 토큰은 서버에 SHA-256 해시로만 저장되고, 기본 30일 유지되며 사용 중이면 자동 연장된다.
- 비밀번호를 연속 5번 틀리면 10분 동안 로그인할 수 없다 (423 ACCOUNT_LOCKED, `lockedUntil` 포함). 틀릴 때마다 `remainingAttempts`를 돌려준다.
- 모든 기록 API는 로그인한 회원의 기록만 다루며, 다른 회원의 기록은 404로 응답한다.

## API 요약

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| POST | /api/auth/signup | 가입 (`pin`, `nickname` 선택), 고유번호와 토큰 발급 (로그인 불필요) |
| POST | /api/auth/login | 로그인 (`memberCode`, `pin`) (로그인 불필요) |
| POST | /api/auth/logout | 현재 토큰 무효화 |
| GET | /api/auth/me | 내 정보 |
| POST | /api/meals | 식단 등록 |
| GET | /api/meals?startDate=&endDate= | 기간별 식단 조회 (생략 시 최근 7일) |
| PUT | /api/meals/{id} | 식단 수정 |
| DELETE | /api/meals/{id} | 식단 삭제 (연결된 혈당은 연결만 해제) |
| POST | /api/glucose | 혈당 등록 (statusFlag 자동 판정) |
| GET | /api/glucose?startDate=&endDate= | 기간별 혈당 조회 (생략 시 최근 7일) |
| PUT | /api/glucose/{id} | 혈당 수정 (statusFlag 재판정) |
| DELETE | /api/glucose/{id} | 혈당 삭제 |
| GET | /api/dashboard/summary?days=7 | 대시보드 요약 (days: 1~90) |
| POST | /api/dev/seed?reset=false | 내 기록으로 최근 7일 샘플 데이터 생성 (reset=true면 내 기존 기록 삭제 후 생성) |

## 요청 예시

```json
POST /api/glucose
{
  "measuredDate": "2026-12-13",
  "measuredTime": "14:20",
  "timingType": "POST_LUNCH_2H",
  "glucoseValue": 176,
  "mealLogId": 12,
  "note": "식후 20분 걷기"
}
```
