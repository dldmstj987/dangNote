/**
 * 식단 목록과 혈당 목록을 날짜별, 시간순으로 묶는다.
 *
 * @param {object[]} meals    식단 응답 목록
 * @param {object[]} glucoses 혈당 응답 목록
 * @returns {{ date: string, items: { kind: 'meal'|'glucose', time: string, data: object }[] }[]}
 *          날짜는 최신순, 같은 날 항목은 시간 오름차순 (같은 시각이면 식단 먼저)
 */
export function groupTimelineByDate(meals = [], glucoses = []) {
  const groups = new Map();

  const push = (date, item) => {
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(item);
  };

  meals.forEach((meal) => push(meal.mealDate, { kind: 'meal', time: meal.mealTime, data: meal }));
  glucoses.forEach((log) => push(log.measuredDate, { kind: 'glucose', time: log.measuredTime, data: log }));

  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, items]) => ({
      date,
      items: items.sort((x, y) => {
        if (x.time !== y.time) return x.time < y.time ? -1 : 1;
        return x.kind === 'meal' ? -1 : 1;
      }),
    }));
}
