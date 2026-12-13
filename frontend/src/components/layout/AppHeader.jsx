import { BookOpen, Droplet, LayoutDashboard, Plus } from 'lucide-react';

/** 상단 메뉴 */
export const NAV_ITEMS = [
  { key: 'home', label: '홈', icon: LayoutDashboard },
  { key: 'journal', label: '일지', icon: BookOpen },
];

/**
 * 상단 헤더.
 * PC에서는 메뉴와 빠른 기록 버튼을 함께 보여주고, 모바일에서는 로고만 남긴다.
 */
export default function AppHeader({ current, onNavigate, onQuickRecord }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:h-16 md:px-6">
        <button type="button" onClick={() => onNavigate('home')} className="flex items-center gap-2" aria-label="홈으로">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
            <Droplet className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-800">당노트</span>
        </button>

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
      </div>
    </header>
  );
}
