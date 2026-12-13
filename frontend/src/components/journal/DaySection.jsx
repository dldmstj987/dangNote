import TimelineItem from './TimelineItem';
import { formatDateTitle, formatNumber } from '../../utils/format';

/**
 * 하루치 기록 묶음 카드.
 * 머리글에 그날의 혈당 측정 횟수, 평균, 주의 이상 건수를 요약한다.
 *
 * @param {{ group: { date: string, items: object[] }, onDelete?: Function }} props
 */
export default function DaySection({ group, onDelete }) {
  const glucoses = group.items.filter((i) => i.kind === 'glucose').map((i) => i.data);
  const mealCount = group.items.length - glucoses.length;
  const avg = glucoses.length ? glucoses.reduce((sum, g) => sum + g.glucoseValue, 0) / glucoses.length : null;
  const alertCount = glucoses.filter((g) => g.statusFlag !== 'NORMAL').length;

  return (
    <section className="card min-w-0 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-slate-50/60 px-4 py-3 md:px-5">
        <h3 className="text-[15px] font-bold text-slate-800">{formatDateTitle(group.date)}</h3>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>식단 {mealCount}건</span>
          <span>혈당 {glucoses.length}회</span>
          {avg !== null && <span>평균 {formatNumber(Math.round(avg * 10) / 10)} mg/dL</span>}
          {alertCount > 0 && <span className="font-semibold text-caution">주의 이상 {alertCount}건</span>}
        </div>
      </header>
      <ul className="px-4 pt-4 pb-3 md:px-5">
        {group.items.map((item, index) => (
          <TimelineItem
            key={`${item.kind}-${item.data.id}`}
            item={item}
            onDelete={onDelete}
            isLast={index === group.items.length - 1}
          />
        ))}
      </ul>
    </section>
  );
}
