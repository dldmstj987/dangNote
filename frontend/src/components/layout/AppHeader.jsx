import { BookOpen, Droplet, LayoutDashboard, LogOut, Plus } from 'lucide-react';

/** 상단 메뉴 */
export const NAV_ITEMS = [
  { key: 'home', label: '홈', icon: LayoutDashboard },
  { key: 'journal', label: '일지', icon: BookOpen },
];

/**
 * 상단 헤더.
 * PC에서는 메뉴와 빠른 기록 버튼을 함께 보여주고, 모바일에서는 로고와 회원 정보만 남긴다.
 */
export default function AppHeader({ current, onNavigate, onQuickRecord, member, onLogout }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:h-16 md:px-6">
        <button type="button" onClick={() => onNavigate('home')} className="flex items-center gap-2" aria-label="홈으로">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
            <Droplet className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-800">당노트</span>
        </button>

        <div className="flex items-center gap-2 md:gap-3">
        <nav className="hidden items-center gap-1 md:flex" aria-label="주 메뉴">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              aria-current={current === key ? 'page' : undefined}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                current === key ? 'bg-brand-soft text-brand' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          ))}
          <button type="button" className="btn-primary ml-2" onClick={onQuickRecord}>
            <Plus className="h-4 w-4" aria-hidden />
            빠른 기록
          </button>
        </nav>

        {member && (
          <div className="flex items-center gap-1 md:border-l md:border-line md:pl-3">
            <div className="text-right leading-tight">
              {member.nickname && <p className="text-xs font-semibold text-slate-700">{member.nickname}</p>}
              <p className="font-mono text-[11px] text-slate-400">{member.memberCode}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="로그아웃"
              title="로그아웃"
            >
              <LogOut className="h-4.5 w-4.5" aria-hidden />
            </button>
          </div>
        )}
        </div>
      </div>
    </header>
  );
}
