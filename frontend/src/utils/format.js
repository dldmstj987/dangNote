import { STATUS_THRESHOLDS } from './constants';

/** 숫자 두 자리 맞춤 */
const pad = (n) => String(n).padStart(2, '0');

/** Date 객체를 로컬 기준 YYYY-MM-DD 문자열로 변환 (toISOString은 UTC라 쓰지 않는다) */
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 오늘 날짜 문자열 */
export function today() {
  return toDateString(new Date());
}

/** 현재 시각 HH:mm */
export function nowTime() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 기준일에서 n일 전 날짜 문자열 */
export function daysAgo(n, base = new Date()) {
  const d = new Date(base);
  d.setDate(d.getDate() - n);
  return toDateString(d);
}

/** YYYY-MM-DD 문자열을 로컬 Date로 해석 */
function parseDate(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 예: 12월 13일 (일) */
export function formatDateLong(dateString) {
  const d = parseDate(dateString);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
}

/** 예: 12/13 */
export function formatDateShort(dateString) {
  const d = parseDate(dateString);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

/** 오늘/어제 표기를 포함한 날짜 제목 */
export function formatDateTitle(dateString) {
  if (dateString === today()) return `오늘 · ${formatDateLong(dateString)}`;
  if (dateString === daysAgo(1)) return `어제 · ${formatDateLong(dateString)}`;
  return formatDateLong(dateString);
}

/** HH:mm:ss 또는 HH:mm을 HH:mm으로 정리 */
export function formatTime(timeString) {
  return timeString ? timeString.slice(0, 5) : '';
}

/** 오전/오후 표기 (예: 오후 2:20) */
export function formatTimeKorean(timeString) {
  const [h, m] = formatTime(timeString).split(':').map(Number);
  if (Number.isNaN(h)) return '';
  const period = h < 12 ? '오전' : '오후';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${hour12}:${pad(m)}`;
}

/** 평균값 표시 (값이 없으면 대시) */
export function formatNumber(value, suffix = '') {
  if (value === null || value === undefined) return '-';
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return `${text}${suffix}`;
}

/**
 * 입력 중인 혈당 값의 예상 판정 (서버 판정과 같은 규칙, 미리보기 용도).
 * @returns {'NORMAL'|'CAUTION'|'SPIKE'|null}
 */
export function previewStatus(timingType, value) {
  const n = Number(value);
  const rule = STATUS_THRESHOLDS[timingType];
  if (!rule || !value || Number.isNaN(n)) return null;
  if (n < rule.cautionFrom) return 'NORMAL';
  if (n < rule.spikeFrom) return 'CAUTION';
  return 'SPIKE';
}
