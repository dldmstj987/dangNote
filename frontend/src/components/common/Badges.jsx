import { CARB_LEVELS, MEAL_TYPES, STATUS_STYLES, labelOf } from '../../utils/constants';

/** 혈당 판정 상태 뱃지 (정상/주의/스파이크) */
export function StatusBadge({ status, size = 'md' }) {
  const style = STATUS_STYLES[status];
  if (!style) return null;
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full font-semibold ${sizeClass} ${style.className}`}>
      {style.label}
    </span>
  );
}

/** 탄수화물 수준 태그 */
export function CarbTag({ level }) {
  const item = CARB_LEVELS.find((c) => c.value === level);
  if (!item) return null;
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${item.className}`}>
      {item.label}
    </span>
  );
}

/** 식사 구분 태그 (아침/점심/저녁/간식) */
export function MealTypeTag({ type }) {
  return (
    <span className="inline-flex items-center rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
      {labelOf(MEAL_TYPES, type)}
    </span>
  );
}
