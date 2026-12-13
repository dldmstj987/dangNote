/**
 * 화면 전반에서 쓰는 구분 값과 표시 정보.
 * 값(value)은 백엔드 enum 이름과 정확히 일치해야 한다.
 */

/** 식사 구분 */
export const MEAL_TYPES = [
  { value: 'BREAKFAST', label: '아침' },
  { value: 'LUNCH', label: '점심' },
  { value: 'DINNER', label: '저녁' },
  { value: 'SNACK', label: '간식' },
];

/** 탄수화물 수준 */
export const CARB_LEVELS = [
  { value: 'LOW', label: '탄수 적게', className: 'bg-normal-soft text-normal' },
  { value: 'MEDIUM', label: '탄수 보통', className: 'bg-slate-100 text-slate-600' },
  { value: 'HIGH', label: '탄수 많이', className: 'bg-caution-soft text-caution' },
];

/** 혈당 측정 시점 */
export const TIMING_TYPES = [
  { value: 'FASTING', label: '공복', short: '공복' },
  { value: 'POST_BREAKFAST_2H', label: '아침 식후 2시간', short: '아침 식후' },
  { value: 'POST_LUNCH_2H', label: '점심 식후 2시간', short: '점심 식후' },
  { value: 'POST_DINNER_2H', label: '저녁 식후 2시간', short: '저녁 식후' },
  { value: 'BEDTIME', label: '취침 전', short: '취침 전' },
];

/** 식후 측정 시점과 짝이 되는 식사 구분 (혈당 기록 시 식단 자동 추천용) */
export const TIMING_TO_MEAL_TYPE = {
  POST_BREAKFAST_2H: 'BREAKFAST',
  POST_LUNCH_2H: 'LUNCH',
  POST_DINNER_2H: 'DINNER',
};

/** 판정 상태별 표시 정보 */
export const STATUS_STYLES = {
  NORMAL: { label: '정상', className: 'bg-normal-soft text-normal', color: '#15803D' },
  CAUTION: { label: '주의', className: 'bg-caution-soft text-caution', color: '#B45309' },
  SPIKE: { label: '스파이크', className: 'bg-spike-soft text-spike', color: '#BE123C' },
};

/**
 * 측정 시점별 판정 기준 (백엔드 GlucoseStatusEvaluator와 동일).
 * cautionFrom 이상이면 주의, spikeFrom 이상이면 스파이크.
 */
export const STATUS_THRESHOLDS = {
  FASTING: { cautionFrom: 100, spikeFrom: 126 },
  POST_BREAKFAST_2H: { cautionFrom: 140, spikeFrom: 180 },
  POST_LUNCH_2H: { cautionFrom: 140, spikeFrom: 180 },
  POST_DINNER_2H: { cautionFrom: 140, spikeFrom: 180 },
  BEDTIME: { cautionFrom: 120, spikeFrom: 150 },
};

/** 라벨 조회 도우미 */
export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;
