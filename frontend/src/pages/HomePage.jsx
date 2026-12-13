import { useState } from 'react';
import { PenLine } from 'lucide-react';
import useAsyncData from '../hooks/useAsyncData';
import { getDashboardSummary, getGlucoseLogs, getMeals } from '../services/api';
import { formatDateLong } from '../utils/format';
import SummaryCards from '../components/dashboard/SummaryCards';
import GlucoseTrendChart from '../components/dashboard/GlucoseTrendChart';
import AlertHighlights from '../components/dashboard/AlertHighlights';
import DayTimelineCard from '../components/dashboard/DayTimelineCard';
import SeedDataButton from '../components/dashboard/SeedDataButton';
import QuickRecordForm from '../components/record/QuickRecordForm';
import useDeleteRecord from '../components/journal/useDeleteRecord';
import { CardHeader, ErrorState, LoadingState } from '../components/common/StateViews';

/** 대시보드 집계 일수 */
const DAYS = 7;

/**
 * 홈 대시보드.
 * PC에서는 왼쪽에 요약/차트/하이라이트, 오른쪽에 빠른 기록과 일별 타임라인을 배치한다.
 * 모바일에서는 한 줄로 쌓이며, 빠른 기록은 하단 내비게이션의 바텀 시트를 사용한다.
 *
 * @param {{ refreshKey: number, onChanged: () => void, onRecordSaved: Function, onNavigate: Function }} props
 */
export default function HomePage({ refreshKey, onChanged, onRecordSaved, onNavigate }) {
  const [panelTab, setPanelTab] = useState('glucose');

  const { data, loading, error, reload } = useAsyncData(async () => {
    const summary = await getDashboardSummary(DAYS);
    // 요약과 같은 기간의 원본 기록 (차트와 타임라인용)
    const [glucoses, meals] = await Promise.all([
      getGlucoseLogs(summary.startDate, summary.endDate),
      getMeals(summary.startDate, summary.endDate),
    ]);
    return { summary, glucoses: glucoses || [], meals: meals || [] };
  }, [refreshKey]);

  const { requestDelete, dialog } = useDeleteRecord(() => {
    reload();
    onChanged?.();
  });

  return (
    <div className="space-y-4 md:space-y-5">
      {/* 상단 인사와 샘플 데이터 버튼 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 md:text-2xl">오늘도 차근차근 기록해요</h1>
          <p className="mt-1 text-sm text-slate-500">
            {data
              ? `${formatDateLong(data.summary.startDate)} ~ ${formatDateLong(data.summary.endDate)} 기준 요약입니다.`
              : `최근 ${DAYS}일 기록을 요약해 보여드립니다.`}
          </p>
        </div>
        <SeedDataButton onSeeded={onChanged} className="w-full sm:w-auto" />
      </div>

      {loading && !data ? (
        <div className="card">
          <LoadingState message="대시보드를 불러오는 중입니다" className="py-16" />
        </div>
      ) : error && !data ? (
        <div className="card">
          <ErrorState error={error} onRetry={reload} className="py-14" />
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12 ${loading ? 'opacity-70 transition-opacity' : ''}`}>
          {/* 왼쪽: 요약, 차트, 하이라이트 */}
          <div className="min-w-0 space-y-4 md:space-y-5 lg:col-span-8">
            <SummaryCards summary={data.summary} />
            <GlucoseTrendChart
              logs={data.glucoses}
              startDate={data.summary.startDate}
              endDate={data.summary.endDate}
            />
            <AlertHighlights alerts={data.summary.alerts || []} />
          </div>

          {/* 오른쪽: 빠른 기록(PC 전용), 일별 타임라인 */}
          <div className="min-w-0 space-y-4 md:space-y-5 lg:col-span-4">
            <section className="card hidden lg:block">
              <CardHeader icon={PenLine} title="빠른 기록" description="지금 먹은 식단이나 측정한 혈당을 바로 남겨 보세요." />
              <div className="p-5">
                <QuickRecordForm
                  tab={panelTab}
                  onTabChange={setPanelTab}
                  onSaved={onRecordSaved}
                  refreshKey={refreshKey}
                />
              </div>
            </section>
            <DayTimelineCard
              meals={data.meals}
              glucoses={data.glucoses}
              onDelete={requestDelete}
              onShowAll={() => onNavigate('journal')}
            />
          </div>
        </div>
      )}

      {dialog}
    </div>
  );
}
