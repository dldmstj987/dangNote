import { useMemo, useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import useAsyncData from '../hooks/useAsyncData';
import { getGlucoseLogs, getMeals } from '../services/api';
import { groupTimelineByDate } from '../utils/timeline';
import { daysAgo, today } from '../utils/format';
import DaySection from '../components/journal/DaySection';
import useDeleteRecord from '../components/journal/useDeleteRecord';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';

/** 조회 기간 빠른 선택 */
const PERIODS = [
  { days: 7, label: '7일' },
  { days: 14, label: '14일' },
  { days: 30, label: '30일' },
];

/** 기록 종류 필터 */
const KIND_FILTERS = [
  { key: 'ALL', label: '전체' },
  { key: 'MEAL', label: '식단만' },
  { key: 'GLUCOSE', label: '혈당만' },
  { key: 'ALERT', label: '주의 이상' },
];

/**
 * 일지 화면: 기간 내 식단과 혈당을 날짜별, 시간순으로 묶어 보여주고 삭제를 지원한다.
 *
 * @param {{ refreshKey: number, onChanged: () => void, onOpenQuickRecord: Function }} props
 */
export default function JournalPage({ refreshKey, onChanged, onOpenQuickRecord }) {
  const [range, setRange] = useState({ startDate: daysAgo(6), endDate: today(), preset: 7 });
  const [kind, setKind] = useState('ALL');

  const { data, loading, error, reload } = useAsyncData(async () => {
    const [meals, glucoses] = await Promise.all([
      getMeals(range.startDate, range.endDate),
      getGlucoseLogs(range.startDate, range.endDate),
    ]);
    return { meals: meals || [], glucoses: glucoses || [] };
  }, [range.startDate, range.endDate, refreshKey]);

  const { requestDelete, dialog } = useDeleteRecord(() => {
    reload();
    onChanged?.();
  });

  // 필터를 적용한 날짜별 묶음
  const groups = useMemo(() => {
    if (!data) return [];
    const meals = kind === 'GLUCOSE' || kind === 'ALERT' ? [] : data.meals;
    let glucoses = kind === 'MEAL' ? [] : data.glucoses;
    if (kind === 'ALERT') glucoses = glucoses.filter((g) => g.statusFlag !== 'NORMAL');
    return groupTimelineByDate(meals, glucoses);
  }, [data, kind]);

  const selectPreset = (days) => setRange({ startDate: daysAgo(days - 1), endDate: today(), preset: days });

  const changeDate = (key) => (e) => {
    const value = e.target.value;
    if (!value) return;
    setRange((r) => {
      const next = { ...r, [key]: value, preset: null };
      // 시작일이 종료일보다 늦어지지 않게 맞춘다
      if (next.startDate > next.endDate) {
        if (key === 'startDate') next.endDate = value;
        else next.startDate = value;
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 md:text-2xl">기록 일지</h1>
          <p className="mt-1 text-sm text-slate-500">하루 동안 먹은 식단과 혈당 변화를 시간순으로 확인하세요.</p>
        </div>
        <button type="button" className="btn-primary hidden md:inline-flex" onClick={() => onOpenQuickRecord('meal')}>
          <Plus className="h-4 w-4" aria-hidden />
          기록 추가
        </button>
      </div>

      {/* 기간과 필터 */}
      <div className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden />
          {PERIODS.map((p) => (
            <button
              key={p.days}
              type="button"
              onClick={() => selectPreset(p.days)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                range.preset === p.days ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              최근 {p.label}
            </button>
          ))}
          <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
            <input
              type="date"
              aria-label="시작일"
              className="field-input py-1.5 text-sm"
              value={range.startDate}
              max={today()}
              onChange={changeDate('startDate')}
            />
            <span className="text-slate-400">~</span>
            <input
              type="date"
              aria-label="종료일"
              className="field-input py-1.5 text-sm"
              value={range.endDate}
              max={today()}
              onChange={changeDate('endDate')}
            />
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto" role="tablist" aria-label="기록 종류 필터">
          {KIND_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={kind === f.key}
              onClick={() => setKind(f.key)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                kind === f.key ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-slate-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* 목록 */}
      {loading && !data ? (
        <div className="card">
          <LoadingState message="일지를 불러오는 중입니다" />
        </div>
      ) : error ? (
        <div className="card">
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : groups.length === 0 ? (
        <div className="card">
          <EmptyState
            title="이 기간에 기록이 없습니다"
            description="식단이나 혈당을 기록하면 이곳에 날짜별로 정리됩니다."
            action={
              <button type="button" className="btn-primary" onClick={() => onOpenQuickRecord('meal')}>
                <Plus className="h-4 w-4" aria-hidden />
                첫 기록 남기기
              </button>
            }
          />
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-4 xl:grid-cols-2 ${loading ? 'opacity-60' : ''}`}>
          {groups.map((group) => (
            <DaySection key={group.date} group={group} onDelete={requestDelete} />
          ))}
        </div>
      )}

      {dialog}
    </div>
  );
}
