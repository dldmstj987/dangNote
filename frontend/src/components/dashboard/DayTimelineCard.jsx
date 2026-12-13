import { useMemo, useState } from 'react';
import { ListChecks } from 'lucide-react';
import { CardHeader, EmptyState } from '../common/StateViews';
import TimelineItem from '../journal/TimelineItem';
import { groupTimelineByDate } from '../../utils/timeline';
import { daysAgo, formatDateShort, today } from '../../utils/format';

/**
 * 대시보드의 일별 타임라인 카드.
 * 최근 7일 중 하루를 골라 그날의 식단과 혈당을 시간순으로 보여준다.
 *
 * @param {{ meals: object[], glucoses: object[], onDelete?: Function, onShowAll?: Function }} props
 */
export default function DayTimelineCard({ meals, glucoses, onDelete, onShowAll }) {
  const [selected, setSelected] = useState(today());

  // 최근 7일 날짜 칩 (오늘이 맨 앞)
  const dates = useMemo(() => Array.from({ length: 7 }, (_, i) => daysAgo(i)), []);

  const items = useMemo(() => {
    const groups = groupTimelineByDate(
      meals.filter((m) => m.mealDate === selected),
      glucoses.filter((g) => g.measuredDate === selected),
    );
    return groups[0]?.items || [];
  }, [meals, glucoses, selected]);

  return (
    <section className="card">
      <CardHeader
        icon={ListChecks}
        title="일별 타임라인"
        right={
          onShowAll && (
            <button type="button" onClick={onShowAll} className="text-xs font-semibold text-brand hover:text-brand-hover">
              일지 전체 보기
            </button>
          )
        }
      />
      <div className="flex gap-1.5 overflow-x-auto px-4 pt-3 pb-1 md:px-5">
        {dates.map((d, i) => (
          <button
            key={d}
            type="button"
            onClick={() => setSelected(d)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              selected === d ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {i === 0 ? '오늘' : i === 1 ? '어제' : formatDateShort(d)}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState title="이 날의 기록이 없습니다" description="빠른 기록으로 식단이나 혈당을 남겨 보세요." />
      ) : (
        <ul className="max-h-[520px] overflow-y-auto px-4 pt-4 pb-3 md:px-5">
          {items.map((item, index) => (
            <TimelineItem
              key={`${item.kind}-${item.data.id}`}
              item={item}
              onDelete={onDelete}
              isLast={index === items.length - 1}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
