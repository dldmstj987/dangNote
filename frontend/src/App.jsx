import { useCallback, useEffect, useState } from 'react';
import AuthPage from './components/auth/AuthPage';
import { ErrorState, LoadingState } from './components/common/StateViews';
import AppHeader from './components/layout/AppHeader';
import BottomNav from './components/layout/BottomNav';
import Sheet from './components/common/Sheet';
import { useToast } from './components/common/Toast';
import QuickRecordForm from './components/record/QuickRecordForm';
import HomePage from './pages/HomePage';
import JournalPage from './pages/JournalPage';
import { getMe, getToken, logout, UNAUTHORIZED_EVENT } from './services/api';

/**
 * 앱 최상위 컴포넌트.
 * 로그인 상태를 확인해 로그인 화면 또는 기록 화면을 보여준다.
 * 저장된 토큰이 있으면 서버에 확인한 뒤 바로 들어간다. (로그인 유지)
 */
export default function App() {
  // checking: 저장된 토큰 확인 중, anonymous: 로그인 필요, error: 서버 연결 실패
  const [auth, setAuth] = useState(() => ({ status: getToken() ? 'checking' : 'anonymous', member: null }));
  const [notice, setNotice] = useState(null);

  const checkSession = useCallback(async () => {
    if (!getToken()) {
      setAuth({ status: 'anonymous', member: null });
      return;
    }
    setAuth({ status: 'checking', member: null });
    try {
      const member = await getMe();
      setAuth({ status: 'authenticated', member });
    } catch (error) {
      // 401이면 api.js가 토큰을 지우고 이벤트를 보낸다. 그 밖의 오류는 다시 시도할 수 있게 한다
      if (error.status === 401) setAuth({ status: 'anonymous', member: null });
      else setAuth({ status: 'error', member: null, error });
    }
  }, []);

  useEffect(() => {
    if (auth.status === 'checking') checkSession();
    // 처음 한 번만 확인한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 사용 중 토큰이 만료되면 로그인 화면으로 돌아간다
  useEffect(() => {
    const handler = (event) => {
      setNotice(event.detail?.message || '로그인이 만료되었습니다. 다시 로그인해 주세요.');
      setAuth({ status: 'anonymous', member: null });
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handler);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handler);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch {
      // 서버에 닿지 않아도 이 기기의 토큰은 지워졌으므로 로그아웃으로 처리한다
    }
    setNotice(null);
    setAuth({ status: 'anonymous', member: null });
  }, []);

  if (auth.status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingState message="로그인 정보를 확인하는 중입니다" />
      </div>
    );
  }

  if (auth.status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <ErrorState error={auth.error} onRetry={checkSession} />
      </div>
    );
  }

  if (auth.status !== 'authenticated') {
    return (
      <AuthPage
        notice={notice}
        onAuthenticated={(member) => {
          setNotice(null);
          setAuth({ status: 'authenticated', member });
        }}
      />
    );
  }

  // 회원이 바뀌면 화면 상태(현재 페이지, 시트)가 남지 않도록 key로 새로 그린다
  return <MainApp key={auth.member.memberCode} member={auth.member} onLogout={handleLogout} />;
}

/**
 * 로그인 후 화면.
 * 화면 전환(홈/일지), 빠른 기록 시트, 데이터 새로고침 신호(refreshKey)를 관리한다.
 */
function MainApp({ member, onLogout }) {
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
      <AppHeader
        current={page}
        onNavigate={navigate}
        onQuickRecord={() => openQuickRecord()}
        member={member}
        onLogout={onLogout}
      />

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
