import { useMemo, useState } from 'react';
import { LineChart as LineChartIcon } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CardHeader, EmptyState } from '../common/StateViews';
import { StatusBadge } from '../common/Badges';
import { STATUS_STYLES } from '../../utils/constants';
import { formatDateLong, formatDateShort, previewStatus, toDateString } from '../../utils/format';

/**
 * 측정 시점 계열 정의.
 * rule: 점 색(판정)을 계산할 때 쓸 기준 측정 시점
 */
const SERIES = {
  FASTING: { label: '공복', color: '#0F766E', rule: 'FASTING', match: (t) => t === 'FASTING' },
  POST: { label: '식후 2시간', color: '#6366F1', rule: 'POST_LUNCH_2H', match: (t) => t.startsWith('POST_') },
  BEDTIME: { label: '취침 전', color: '#64748B', rule: 'BEDTIME', match: (t) => t === 'BEDTIME' },
  POST_BREAKFAST_2H: {
    label: '아침 식후',
    color: '#0EA5E9',
    rule: 'POST_BREAKFAST_2H',
    match: (t) => t === 'POST_BREAKFAST_2H',
  },
  POST_LUNCH_2H: { label: '점심 식후', color: '#6366F1', rule: 'POST_LUNCH_2H', match: (t) => t === 'POST_LUNCH_2H' },
  POST_DINNER_2H: { label: '저녁 식후', color: '#A855F7', rule: 'POST_DINNER_2H', match: (t) => t === 'POST_DINNER_2H' },
};

/**
 * 보기 전환.
 * series: 그릴 계열, refs: 기준선 (목표는 회색 점선, 스파이크는 붉은 점선)
 */
const VIEWS = [
  {
    key: 'ALL',
    label: '전체',
    series: ['FASTING', 'POST', 'BEDTIME'],
    refs: [
      { y: 100, label: '공복 목표 100', tone: 'target' },
      { y: 140, label: '식후 목표 140', tone: 'target' },
    ],
  },
  {
    key: 'FASTING',
    label: '공복',
    series: ['FASTING'],
    refs: [
      { y: 100, label: '목표 100', tone: 'target' },
      { y: 126, label: '스파이크 126', tone: 'spike' },
    ],
  },
  {
    key: 'POST',
    label: '식후 2시간',
    series: ['POST_BREAKFAST_2H', 'POST_LUNCH_2H', 'POST_DINNER_2H'],
    refs: [
      { y: 140, label: '목표 140', tone: 'target' },
      { y: 180, label: '스파이크 180', tone: 'spike' },
    ],
  },
  {
    key: 'BEDTIME',
    label: '취침 전',
    series: ['BEDTIME'],
    refs: [
      { y: 120, label: '목표 120', tone: 'target' },
      { y: 150, label: '스파이크 150', tone: 'spike' },
    ],
  },
];

const REF_COLORS = { target: '#94A3B8', spike: '#BE123C' };

/** 소수 첫째 자리 반올림 */
const round1 = (v) => Math.round(v * 10) / 10;

/** 시작일부터 종료일까지 날짜 목록 */
function dateRange(startDate, endDate) {
  const list = [];
  const [y, m, d] = startDate.split('-').map(Number);
  const cursor = new Date(y, m - 1, d);
  for (let i = 0; i < 400; i++) {
    const key = toDateString(cursor);
    list.push(key);
    if (key >= endDate) break;
    cursor.setDate(cursor.getDate() + 1);
  }
  return list;
}

/** 점: 정상은 흰 점, 주의/스파이크는 판정 색으로 채운다 */
function renderDot(seriesKey) {
  return function SeriesDot({ cx, cy, value, index }) {
    if (cx === undefined || cy === undefined || value === null || value === undefined) return null;
    const status = previewStatus(SERIES[seriesKey].rule, value);
    const alert = status && status !== 'NORMAL';
    return (
      <circle
        key={`${seriesKey}-${index}`}
        cx={cx}
        cy={cy}
        r={alert ? 5 : 4}
        fill={alert ? STATUS_STYLES[status].color : '#FFFFFF'}
        stroke={SERIES[seriesKey].color}
        strokeWidth={2}
      />
    );
  };
}

/** 날짜 하나에 대한 상세 정보 */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.value !== null && p.value !== undefined);
  if (!rows.length) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="mb-1.5 font-semibold text-slate-700">{formatDateLong(label)}</p>
      <ul className="space-y-1">
        {rows.map((p) => {
          const series = SERIES[p.dataKey];
          const count = p.payload[`${p.dataKey}__n`];
          return (
            <li key={p.dataKey} className="flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: series.color }} />
              <span className="w-16 text-slate-500">{series.label}</span>
              <span className="font-bold text-slate-800 tabular-nums">{p.value}</span>
              <StatusBadge status={previewStatus(series.rule, p.value)} size="sm" />
              {count > 1 && <span className="text-slate-400">{count}회 평균</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * 측정 시점별 일별 혈당 추이.
 * 하루 몇 번 측정하는 기록에 맞게 가로축은 날짜, 선은 측정 시점(공복, 식후, 취침 전)별로 나눈다.
 * 같은 날 같은 시점을 여러 번 측정했다면 평균값을 사용한다.
 *
 * @param {{ logs: object[], startDate: string, endDate: string }} props
 */
export default function GlucoseTrendChart({ logs, startDate, endDate }) {
  const [viewKey, setViewKey] = useState('ALL');
  const view = VIEWS.find((v) => v.key === viewKey);

  const { rows, hasData } = useMemo(() => {
    let found = false;
    const data = dateRange(startDate, endDate).map((date) => {
      const row = { date };
      view.series.forEach((key) => {
        const values = logs
          .filter((log) => log.measuredDate === date && SERIES[key].match(log.timingType))
          .map((log) => log.glucoseValue);
        row[key] = values.length ? round1(values.reduce((a, b) => a + b, 0) / values.length) : null;
        row[`${key}__n`] = values.length;
        if (values.length) found = true;
      });
      return row;
    });
    return { rows: data, hasData: found };
  }, [logs, startDate, endDate, view]);

  // 세로축 눈금: 60부터 40 간격 (100, 140, 180 기준선과 맞춘다)
  const yTicks = useMemo(() => {
    const max = Math.max(
      0,
      ...rows.flatMap((row) => view.series.map((key) => row[key] ?? 0)),
      ...view.refs.map((ref) => ref.y),
    );
    const ticks = [];
    for (let t = 60; t <= max; t += 40) ticks.push(t);
    ticks.push(ticks[ticks.length - 1] + 40);
    return ticks;
  }, [rows, view]);

  return (
    <section className="card">
      <CardHeader
        icon={LineChartIcon}
        title="혈당 추이"
        description="측정 시점별로 날짜에 따른 변화를 비교합니다. 같은 날 여러 번 쟀다면 평균값입니다."
      />
      <div className="space-y-2.5 px-3 pt-3 md:px-5">
        <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="측정 시점 보기">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={viewKey === v.key}
              onClick={() => setViewKey(v.key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewKey === v.key ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        {/* 범례 */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500">
          {view.series.map((key) => (
            <span key={key} className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded" style={{ backgroundColor: SERIES[key].color }} />
              {SERIES[key].label}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-caution" />
            주의
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-spike" />
            스파이크
          </span>
        </div>
      </div>

      {!hasData ? (
        <EmptyState title="표시할 혈당 기록이 없습니다" description="혈당을 기록하거나 샘플 데이터를 생성해 보세요." />
      ) : (
        <div className="h-60 px-1 pt-2 pb-3 md:h-80 md:px-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 12, right: 72, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatDateShort}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
                padding={{ left: 12, right: 12 }}
              />
              <YAxis
                domain={[yTicks[0], yTicks[yTicks.length - 1]]}
                ticks={yTicks}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              {view.refs.map((ref) => (
                <ReferenceLine
                  key={ref.y}
                  y={ref.y}
                  stroke={REF_COLORS[ref.tone]}
                  strokeDasharray="5 4"
                  label={{ value: ref.label, position: 'right', fontSize: 10, fill: REF_COLORS[ref.tone] }}
                />
              ))}
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#94A3B8', strokeDasharray: '3 3' }} />
              {view.series.map((key) => (
                <Line
                  key={key}
                  type="linear"
                  dataKey={key}
                  name={SERIES[key].label}
                  stroke={SERIES[key].color}
                  strokeWidth={2}
                  connectNulls
                  dot={renderDot(key)}
                  activeDot={{ r: 6, fill: SERIES[key].color, stroke: '#FFFFFF', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
