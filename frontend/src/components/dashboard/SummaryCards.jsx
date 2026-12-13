import { Activity, Sunrise, Target } from 'lucide-react';
import { formatNumber } from '../../utils/format';

/** 요약 카드 한 칸 */
function SummaryCard({ icon: Icon, title, value, unit, caption, children }) {
  return (
    <div className="card flex flex-col gap-3 p-4 md:p-5">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        {title}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold tracking-tight text-slate-800 tabular-nums">{value}</span>
        {unit && value !== '-' && <span className="text-sm font-medium text-slate-400">{unit}</span>}
      </div>
      {children}
      {caption && <p className="text-xs text-slate-500">{caption}</p>}
    </div>
  );
}

/** 공복 평균에 따른 안내 문구 */
function fastingCaption(value) {
  if (value === null || value === undefined) return '공복 혈당 기록이 아직 없습니다';
  if (value < 100) return '공복 목표(100 미만) 안에 있습니다';
  if (value < 126) return '공복 목표보다 조금 높습니다';
  return '공복 혈당이 높은 편입니다. 추이를 살펴보세요';
}

/**
 * 대시보드 요약 카드 3개: 평균 혈당, 공복 평균, 목표 범위 내 비율(TIR).
 * @param {{ summary: object }} props 대시보드 요약 응답
 */
export default function SummaryCards({ summary }) {
  const total = summary.totalCount || 0;
  const ratio = summary.inRangeRatio;

  // 상태별 비율 막대 (합계 0이면 표시하지 않음)
  const segments = [
    { key: 'normal', count: summary.normalCount, className: 'bg-normal' },
    { key: 'caution', count: summary.cautionCount, className: 'bg-caution' },
    { key: 'spike', count: summary.spikeCount, className: 'bg-spike' },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
      <SummaryCard
        icon={Activity}
        title={`최근 ${summary.days}일 평균 혈당`}
        value={formatNumber(summary.averageGlucose)}
        unit="mg/dL"
        caption={total > 0 ? `총 ${total}회 측정` : '측정 기록이 아직 없습니다'}
      />
      <SummaryCard
        icon={Sunrise}
        title="공복 평균 혈당"
        value={formatNumber(summary.fastingAverageGlucose)}
        unit="mg/dL"
        caption={fastingCaption(summary.fastingAverageGlucose)}
      />
      <SummaryCard icon={Target} title="목표 범위 내 비율 (TIR)" value={formatNumber(ratio)} unit="%">
        {total > 0 && (
          <div>
            <div className="flex h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
              {segments.map((s) =>
                s.count > 0 ? (
                  <div key={s.key} className={s.className} style={{ width: `${(s.count / total) * 100}%` }} />
                ) : null,
              )}
            </div>
            <div className="mt-2 flex gap-3 text-xs text-slate-500">
              <span>
                정상 <b className="font-semibold text-normal">{summary.normalCount}</b>
              </span>
              <span>
                주의 <b className="font-semibold text-caution">{summary.cautionCount}</b>
              </span>
              <span>
                스파이크 <b className="font-semibold text-spike">{summary.spikeCount}</b>
              </span>
            </div>
          </div>
        )}
        {total === 0 && <p className="text-xs text-slate-500">측정 기록이 쌓이면 비율이 표시됩니다</p>}
      </SummaryCard>
    </div>
  );
}
