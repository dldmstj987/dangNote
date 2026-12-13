import { useState } from 'react';
import { ChevronDown, ChevronUp, Siren, UtensilsCrossed } from 'lucide-react';
import { CardHeader, EmptyState } from '../common/StateViews';
import { CarbTag, MealTypeTag, StatusBadge } from '../common/Badges';
import { formatDateShort, formatTimeKorean } from '../../utils/format';

/** 처음에 보여줄 항목 수 */
const INITIAL_COUNT = 4;

/**
 * 주의/스파이크 혈당과 연결된 식단 하이라이트.
 * @param {{ alerts: object[] }} props 대시보드 요약의 alerts
 */
export default function AlertHighlights({ alerts }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? alerts : alerts.slice(0, INITIAL_COUNT);

  return (
    <section className="card">
      <CardHeader
        icon={Siren}
        title="주의가 필요한 혈당과 식단"
        description="주의 또는 스파이크로 판정된 기록과 그 전에 먹은 식단입니다."
        right={alerts.length > 0 && <span className="text-xs font-semibold text-slate-500">{alerts.length}건</span>}
      />

      {alerts.length === 0 ? (
        <EmptyState title="주의가 필요한 기록이 없습니다" description="최근 기록이 모두 목표 범위 안에 있습니다." />
      ) : (
        <>
          <ul className="grid gap-3 p-4 md:grid-cols-2 md:p-5">
            {visible.map((item) => (
              <li
                key={item.glucoseLogId}
                className={`rounded-xl border p-3.5 ${
                  item.statusFlag === 'SPIKE' ? 'border-spike/20 bg-spike-soft/40' : 'border-caution/20 bg-caution-soft/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      {formatDateShort(item.measuredDate)} {formatTimeKorean(item.measuredTime)} · {item.timingTypeLabel}
                    </p>
                    <p className="mt-0.5 flex items-baseline gap-1">
                      <span className="text-xl font-bold text-slate-800 tabular-nums">{item.glucoseValue}</span>
                      <span className="text-xs text-slate-400">mg/dL</span>
                    </p>
                  </div>
                  <StatusBadge status={item.statusFlag} />
                </div>

                {item.meal ? (
                  <div className="mt-3 rounded-lg bg-white/80 p-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <UtensilsCrossed className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                      <MealTypeTag type={item.meal.mealType} />
                      <CarbTag level={item.meal.carbLevel} />
                      <span className="text-[11px] text-slate-400">{formatTimeKorean(item.meal.mealTime)}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-snug break-keep text-slate-700">{item.meal.menuText}</p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">연결된 식단이 없습니다</p>
                )}

                {item.note && <p className="mt-2 text-xs text-slate-500">메모: {item.note}</p>}
              </li>
            ))}
          </ul>

          {alerts.length > INITIAL_COUNT && (
            <div className="border-t border-line px-5 py-2.5 text-center">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-hover"
              >
                {expanded ? (
                  <>
                    접기 <ChevronUp className="h-4 w-4" aria-hidden />
                  </>
                ) : (
                  <>
                    {alerts.length - INITIAL_COUNT}건 더 보기 <ChevronDown className="h-4 w-4" aria-hidden />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
