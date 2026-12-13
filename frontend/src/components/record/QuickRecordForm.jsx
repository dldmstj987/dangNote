import { Droplet, UtensilsCrossed } from 'lucide-react';
import MealForm from './MealForm';
import GlucoseForm from './GlucoseForm';

const TABS = [
  { key: 'meal', label: '식단 기록', icon: UtensilsCrossed },
  { key: 'glucose', label: '혈당 기록', icon: Droplet },
];

/**
 * 식단/혈당 탭을 전환하며 입력하는 빠른 기록 폼.
 * 바텀 시트와 PC 대시보드의 입력 영역에서 함께 사용한다.
 *
 * @param {{ tab: 'meal'|'glucose', onTabChange: Function, onSaved: Function, refreshKey?: number }} props
 */
export default function QuickRecordForm({ tab, onTabChange, onSaved, refreshKey }) {
  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="기록 종류">
        {TABS.map(({ key, label, icon: Icon }) => {
          const selected = tab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onTabChange(key)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
                selected ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          );
        })}
      </div>

      {/* 탭을 바꿔도 입력 중인 내용이 남도록 둘 다 유지하고 숨김 처리만 한다 */}
      <div hidden={tab !== 'meal'}>
        <MealForm onSaved={(meal) => onSaved?.('meal', meal)} />
      </div>
      <div hidden={tab !== 'glucose'}>
        <GlucoseForm onSaved={(log) => onSaved?.('glucose', log)} refreshKey={refreshKey} />
      </div>
    </div>
  );
}
