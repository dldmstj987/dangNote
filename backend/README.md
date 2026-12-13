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
| DEV_SEED_ENABLED | true | 샘플 데이터 API 활성화 여부 |

## API 요약

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| POST | /api/meals | 식단 등록 |
| GET | /api/meals?startDate=&endDate= | 기간별 식단 조회 (생략 시 최근 7일) |
| PUT | /api/meals/{id} | 식단 수정 |
| DELETE | /api/meals/{id} | 식단 삭제 (연결된 혈당은 연결만 해제) |
| POST | /api/glucose | 혈당 등록 (statusFlag 자동 판정) |
| GET | /api/glucose?startDate=&endDate= | 기간별 혈당 조회 (생략 시 최근 7일) |
| PUT | /api/glucose/{id} | 혈당 수정 (statusFlag 재판정) |
| DELETE | /api/glucose/{id} | 혈당 삭제 |
| GET | /api/dashboard/summary?days=7 | 대시보드 요약 (days: 1~90) |
| POST | /api/dev/seed?reset=false | 최근 7일 샘플 데이터 생성 (reset=true면 기존 기록 삭제 후 생성) |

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
