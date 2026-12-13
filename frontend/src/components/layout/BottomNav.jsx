import { BookOpen, LayoutDashboard, Plus } from 'lucide-react';

/** 하단 탭 하나 */
function NavTab({ active, icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
        active ? 'text-brand' : 'text-slate-400'
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden />
      {label}
    </button>
  );
}

/**
 * 모바일 전용 하단 내비게이션 바: [홈] [빠른 기록] [일지].
 * 가운데 빠른 기록 버튼은 위로 솟은 원형 강조 버튼이다.
 */
export default function BottomNav({ current, onNavigate, onQuickRecord }) {
  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden"
      aria-label="하단 메뉴"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch">
        <NavTab active={current === 'home'} icon={LayoutDashboard} label="홈" onClick={() => onNavigate('home')} />

        <div className="flex flex-1 items-start justify-center">
          <button
            type="button"
            onClick={onQuickRecord}
            className="-mt-5 flex flex-col items-center gap-1 text-[11px] font-semibold text-brand"
            aria-label="빠른 기록"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg ring-4 ring-white transition active:scale-95 active:bg-brand-hover">
              <Plus className="h-7 w-7" aria-hidden />
            </span>
            빠른 기록
          </button>
        </div>

        <NavTab active={current === 'journal'} icon={BookOpen} label="일지" onClick={() => onNavigate('journal')} />
      </div>
    </nav>
  );
}
