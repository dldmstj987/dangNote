# 당노트 (DangNote)

웹과 모바일에서 함께 쓰는 반응형 혈당·식단 기록 앱입니다. 식단과 혈당을 빠르게 기록하고, 측정 시점별 기준에 따라 정상/주의/스파이크를 자동 판정하며, 주의가 필요한 혈당과 그 전에 먹은 식단을 연결해 보여줍니다.

## 구성

| 폴더 | 기술 | 설명 |
| --- | --- | --- |
| [backend](backend) | Java 17, Spring Boot 3.3, Spring Data JPA, MySQL 8.0 | REST API 서버 (포트 8080) |
| [frontend](frontend) | React 18, Vite 6, Tailwind CSS 4, recharts, lucide-react | 반응형 웹 화면 (포트 5173) |

## 주요 기능

- 회원: 고유번호(예: DN-7K3M-Q9XP)와 숫자 4자리 비밀번호로 로그인, 로그인 유지, 회원별 기록 분리
- 보안: 비밀번호 5번 틀리면 10분 잠금, 비밀번호는 BCrypt 해시로만 저장
- 식단 기록: 식사 구분, 메뉴, 탄수화물 양, 메모
- 혈당 기록: 측정 시점별 자동 판정, 같은 날 식단과 연결
- 대시보드: 최근 7일 평균 혈당, 공복 평균, 목표 범위 내 비율(TIR), 측정 시점별 추이 그래프, 주의/스파이크 식단 하이라이트
- 일지: 날짜별, 시간순 타임라인과 기록 삭제
- 개발용 7일 샘플 데이터 생성

## 판정 기준 (mg/dL)

| 측정 시점 | 정상 | 주의 | 스파이크 |
| --- | --- | --- | --- |
| 공복 | 100 미만 | 100~125 | 126 이상 |
| 식후 2시간 | 140 미만 | 140~179 | 180 이상 |
| 취침 전 | 120 미만 | 120~149 | 150 이상 |

## 실행 순서

1. MySQL 8.0에서 [backend/db/schema.sql](backend/db/schema.sql) 실행 (회원 기능 이전 DB는 [V2__members.sql](backend/db/migrations/V2__members.sql)로 갱신, 기존 기록은 삭제됨)
2. 백엔드 실행: DB 접속 정보를 환경변수(`DB_USERNAME`, `DB_PASSWORD` 등)로 주고 실행 ([backend/README.md](backend/README.md))
3. 프론트엔드 실행: `frontend` 폴더에서 `npm install` 후 `npm run dev` ([frontend/README.md](frontend/README.md))
4. 브라우저에서 `http://localhost:5173` 접속, [처음 사용하기]로 고유번호를 발급받은 뒤 [7일 샘플 데이터 생성]으로 화면 확인
