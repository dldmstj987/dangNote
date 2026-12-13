import { useCallback, useState } from 'react';
import AppHeader from './components/layout/AppHeader';
import BottomNav from './components/layout/BottomNav';
import Sheet from './components/common/Sheet';
import { useToast } from './components/common/Toast';
import QuickRecordForm from './components/record/QuickRecordForm';
import HomePage from './pages/HomePage';
import JournalPage from './pages/JournalPage';

/**
 * 앱 최상위 컴포넌트.
 * 화면 전환(홈/일지), 빠른 기록 시트, 데이터 새로고침 신호(refreshKey)를 관리한다.
 */
export default function App() {
  const toast = useToast();
  const [page, setPage] = useState('home');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState('meal');
  // 기록이 추가/삭제될 때마다 증가시켜 각 화면이 데이터를 다시 불러오게 한다
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const navigate = useCallback((next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openQuickRecord = useCallback((tab) => {
    if (tab === 'meal' || tab === 'glucose') setSheetTab(tab);
    setSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  /** 빠른 기록 저장 성공 처리 */
  const handleRecordSaved = useCallback(
    (kind, saved) => {
      if (kind === 'meal') {
        toast.success('식단을 기록했습니다.');
      } else {
        toast.success(`혈당 ${saved.glucoseValue} mg/dL, ${saved.statusFlagLabel}(으)로 기록했습니다.`);
      }
      refresh();
    },
    [toast, refresh],
  );

  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader current={page} onNavigate={navigate} onQuickRecord={() => openQuickRecord()} />

      {/* 모바일에서는 하단 내비게이션 높이만큼 여백을 둔다 */}
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-28 md:px-6 md:pt-6 md:pb-10">
        {page === 'home' ? (
          <HomePage
            refreshKey={refreshKey}
            onChanged={refresh}
            onRecordSaved={handleRecordSaved}
            onNavigate={navigate}
          />
        ) : (
          <JournalPage refreshKey={refreshKey} onChanged={refresh} onOpenQuickRecord={openQuickRecord} />
        )}
      </main>

      <BottomNav current={page} onNavigate={navigate} onQuickRecord={() => openQuickRecord()} />

      <Sheet open={sheetOpen} onClose={closeSheet} title="빠른 기록">
        <QuickRecordForm
          tab={sheetTab}
          onTabChange={setSheetTab}
          refreshKey={refreshKey}
          onSaved={(kind, saved) => {
            handleRecordSaved(kind, saved);
            // 식단을 저장하면 이어서 혈당을 기록하기 쉽도록 혈당 탭으로 넘기고, 혈당 저장 후에는 닫는다
            if (kind === 'meal') setSheetTab('glucose');
            else closeSheet();
          }}
        />
      </Sheet>
    </div>
  );
}
