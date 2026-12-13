# DangNote Web (혈당/식단 기록 프론트엔드)

React 18 (JavaScript) + Vite 6 + Tailwind CSS 4 + recharts + lucide-react

## 실행

백엔드(`http://localhost:8080`)를 먼저 실행한 뒤:

```powershell
npm install
```

```powershell
npm run dev
```

브라우저에서 `http://localhost:5173` 을 엽니다. 백엔드 주소를 바꾸려면 `.env.example`을 `.env.local`로 복사해 `VITE_API_BASE_URL`을 수정합니다.

## 폴더 구조

```
src/
├─ main.jsx, App.jsx, index.css     진입점, 화면 전환, 디자인 토큰
├─ services/api.js                  백엔드 REST API 통신
├─ hooks/useAsyncData.js            로딩/에러 상태를 포함한 조회 훅
├─ utils/                           구분 값, 날짜 포맷, 타임라인 묶기
├─ pages/HomePage.jsx               홈 대시보드
├─ pages/JournalPage.jsx            기록 일지
└─ components/
   ├─ common/      뱃지, 로딩/에러/빈 화면, 토스트, 시트(바텀 시트/모달), 확인 창
   ├─ layout/      상단 헤더(PC), 하단 내비게이션(모바일)
   ├─ dashboard/   요약 카드, 혈당 추이 차트, 주의 하이라이트, 일별 타임라인, 샘플 데이터 버튼
   ├─ record/      빠른 기록 탭, 식단 폼, 혈당 폼
   └─ journal/     타임라인 항목, 날짜 묶음, 삭제 확인 훅
```
