import { Droplet, Link2, Trash2, UtensilsCrossed } from 'lucide-react';
import { CarbTag, MealTypeTag, StatusBadge } from '../common/Badges';
import { MEAL_TYPES, STATUS_STYLES, TIMING_TYPES, labelOf } from '../../utils/constants';
import { formatTimeKorean } from '../../utils/format';

/** 혈당 항목의 아이콘 배경색 (판정 결과에 따라) */
const glucoseIconClass = (status) => STATUS_STYLES[status]?.className || 'bg-slate-100 text-slate-500';

/**
 * 타임라인의 기록 한 줄 (식단 또는 혈당).
 * onDelete가 주어지면 삭제 버튼을 표시한다.
 *
 * @param {{ item: { kind: 'meal'|'glucose', time: string, data: object }, onDelete?: Function, isLast?: boolean }} props
 */
export default function TimelineItem({ item, onDelete, isLast = false }) {
  const { kind, data } = item;
  const isMeal = kind === 'meal';

  return (
    <li className="relative flex gap-3">
      {/* 세로 연결선과 아이콘 */}
      <div className="flex flex-col items-center">
        <span
          className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            isMeal ? 'bg-brand-soft text-brand' : glucoseIconClass(data.statusFlag)
          }`}
        >
          {isMeal ? <UtensilsCrossed className="h-4 w-4" aria-hidden /> : <Droplet className="h-4 w-4" aria-hidden />}
        </span>
        {!isLast && <span className="w-px flex-1 bg-line" aria-hidden />}
      </div>

      {/* 내용 */}
      <div className={`min-w-0 flex-1 ${isLast ? 'pb-1' : 'pb-5'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-400">{formatTimeKorean(item.time)}</p>

            {isMeal ? (
              <>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <MealTypeTag type={data.mealType} />
                  <CarbTag level={data.carbLevel} />
                </div>
                <p className="mt-1.5 text-[15px] leading-snug break-keep text-slate-800">{data.menuText}</p>
                {data.memo && <p className="mt-1 text-xs text-slate-500">메모: {data.memo}</p>}
              </>
            ) : (
              <>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold text-slate-800 tabular-nums">{data.glucoseValue}</span>
                  <span className="text-xs text-slate-400">mg/dL</span>
                  <StatusBadge status={data.statusFlag} size="sm" />
                  <span className="text-xs font-medium text-slate-500">{labelOf(TIMING_TYPES, data.timingType)}</span>
                </div>
                {data.meal && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="truncate">
                      {labelOf(MEAL_TYPES, data.meal.mealType)} 식단: {data.meal.menuText}
                    </span>
                  </p>
                )}
                {data.note && <p className="mt-1 text-xs text-slate-500">메모: {data.note}</p>}
              </>
            )}
          </div>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              className="shrink-0 rounded-lg p-2 text-slate-300 transition hover:bg-spike-soft hover:text-spike"
              aria-label={isMeal ? '식단 기록 삭제' : '혈당 기록 삭제'}
              title="삭제"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
