import { useEffect, useId, useState } from 'react';
import { Link2, Loader2 } from 'lucide-react';
import { Field, toFieldErrorMap } from './FormControls';
import { StatusBadge } from '../common/Badges';
import { MEAL_TYPES, STATUS_THRESHOLDS, TIMING_TO_MEAL_TYPE, TIMING_TYPES, labelOf } from '../../utils/constants';
import { formatTimeKorean, nowTime, previewStatus, today } from '../../utils/format';
import { createGlucose, getMeals } from '../../services/api';

/** 현재 시각에 어울리는 측정 시점 */
function guessTimingType() {
  const h = new Date().getHours();
  if (h < 9) return 'FASTING';
  if (h < 12) return 'POST_BREAKFAST_2H';
  if (h < 17) return 'POST_LUNCH_2H';
  if (h < 21) return 'POST_DINNER_2H';
  return 'BEDTIME';
}

const initialState = () => ({
  measuredDate: today(),
  measuredTime: nowTime(),
  timingType: guessTimingType(),
  glucoseValue: '',
  mealLogId: '',
  note: '',
});

/**
 * 혈당 기록 폼 (POST /api/glucose).
 * 같은 날 등록된 식단을 골라 mealLogId로 연결할 수 있다.
 *
 * @param {{ onSaved: (log: object) => void, refreshKey?: number }} props
 */
export default function GlucoseForm({ onSaved, refreshKey = 0 }) {
  const uid = useId();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // 선택한 날짜의 식단 목록
  const [meals, setMeals] = useState([]);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [mealsError, setMealsError] = useState('');
  // 사용자가 식단을 직접 고른 뒤에는 자동 추천으로 덮어쓰지 않는다
  const [mealTouched, setMealTouched] = useState(false);

  // 날짜가 바뀌면 해당 날짜의 식단을 다시 불러온다
  useEffect(() => {
    if (!form.measuredDate) return undefined;
    let cancelled = false;
    setMealsLoading(true);
    setMealsError('');
    getMeals(form.measuredDate, form.measuredDate)
      .then((list) => {
        if (cancelled) return;
        setMeals(list || []);
        // 이전에 고른 식단이 새 목록에 없으면 선택을 비운다
        setForm((f) => (list?.some((m) => String(m.id) === String(f.mealLogId)) ? f : { ...f, mealLogId: '' }));
      })
      .catch((err) => {
        if (!cancelled) {
          setMeals([]);
          setMealsError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setMealsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form.measuredDate, refreshKey]);

  // 식후 측정이면 측정 시각 이전에 먹은 같은 끼니 식단 중 가장 최근 것을 자동으로 추천한다
  // (측정 시각보다 나중에 먹은 식단은 원인이 될 수 없으므로 연결하지 않는다)
  useEffect(() => {
    if (mealTouched) return;
    const mealType = TIMING_TO_MEAL_TYPE[form.timingType];
    const measured = form.measuredTime?.slice(0, 5);
    const match = mealType
      ? [...meals]
          .reverse()
          .find((m) => m.mealType === mealType && (!measured || m.mealTime.slice(0, 5) <= measured))
      : null;
    setForm((f) => ({ ...f, mealLogId: match ? String(match.id) : '' }));
  }, [form.timingType, form.measuredTime, meals, mealTouched]);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    const value = Number(form.glucoseValue);
    if (!form.measuredDate) next.measuredDate = '측정 날짜를 선택해 주세요.';
    if (!form.measuredTime) next.measuredTime = '측정 시간을 입력해 주세요.';
    if (!form.glucoseValue) next.glucoseValue = '혈당 수치를 입력해 주세요.';
    else if (!Number.isInteger(value) || value < 20 || value > 600)
      next.glucoseValue = '20에서 600 사이의 정수로 입력해 주세요.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSaving(true);
    try {
      const saved = await createGlucose({
        measuredDate: form.measuredDate,
        measuredTime: form.measuredTime,
        timingType: form.timingType,
        glucoseValue: Number(form.glucoseValue),
        mealLogId: form.mealLogId ? Number(form.mealLogId) : null,
        note: form.note.trim() || null,
      });
      setForm(initialState());
      setMealTouched(false);
      onSaved?.(saved);
    } catch (error) {
      setErrors(toFieldErrorMap(error));
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const preview = previewStatus(form.timingType, form.glucoseValue);
  const rule = STATUS_THRESHOLDS[form.timingType];

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
        <Field label="날짜" htmlFor={`${uid}-glucose-date`} error={errors.measuredDate}>
          <input
            id={`${uid}-glucose-date`}
            type="date"
            className="field-input"
            value={form.measuredDate}
            max={today()}
            onChange={(e) => {
              set('measuredDate')(e.target.value);
              setMealTouched(false);
            }}
          />
        </Field>
        <Field label="시간" htmlFor={`${uid}-glucose-time`} error={errors.measuredTime}>
          <input
            id={`${uid}-glucose-time`}
            type="time"
            className="field-input"
            value={form.measuredTime}
            onChange={(e) => set('measuredTime')(e.target.value)}
          />
        </Field>
      </div>

      <Field label="측정 시점">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="측정 시점">
          {TIMING_TYPES.map((t) => {
            const selected = form.timingType === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => set('timingType')(t.value)}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                  selected
                    ? 'border-brand bg-brand-soft text-brand'
                    : 'border-line bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </Field>

      <Field
        label="혈당 수치"
        htmlFor={`${uid}-glucose-value`}
        error={errors.glucoseValue}
        hint={rule && `정상 ${rule.cautionFrom} 미만 · 주의 ${rule.cautionFrom}~${rule.spikeFrom - 1} · 스파이크 ${rule.spikeFrom} 이상`}
      >
        <div className="relative">
          <input
            id={`${uid}-glucose-value`}
            type="number"
            inputMode="numeric"
            min={20}
            max={600}
            className="field-input pr-28 text-2xl font-bold tabular-nums"
            placeholder="0"
            value={form.glucoseValue}
            onChange={(e) => set('glucoseValue')(e.target.value)}
          />
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-2">
            {preview && <StatusBadge status={preview} size="sm" />}
            <span className="text-sm text-slate-400">mg/dL</span>
          </div>
        </div>
      </Field>

      <Field
        label="연결할 식단 (선택)"
        htmlFor={`${uid}-glucose-meal`}
        error={errors.mealLogId || mealsError}
        hint={
          mealsLoading
            ? '식단 목록을 불러오는 중입니다'
            : meals.length === 0
              ? '이 날짜에 등록된 식단이 없습니다. 식단을 먼저 기록하면 연결할 수 있어요.'
              : '식후 측정이면 같은 끼니의 식단을 자동으로 골라 둡니다.'
        }
      >
        <div className="relative">
          <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <select
            id={`${uid}-glucose-meal`}
            className="field-input appearance-none pl-10"
            value={form.mealLogId}
            disabled={mealsLoading || meals.length === 0}
            onChange={(e) => {
              set('mealLogId')(e.target.value);
              setMealTouched(true);
            }}
          >
            <option value="">연결하지 않음</option>
            {meals.map((m) => (
              <option key={m.id} value={m.id}>
                {labelOf(MEAL_TYPES, m.mealType)} {formatTimeKorean(m.mealTime)} - {m.menuText}
              </option>
            ))}
          </select>
        </div>
      </Field>

      <Field label="컨디션 및 운동 메모 (선택)" htmlFor={`${uid}-glucose-note`} error={errors.note}>
        <input
          id={`${uid}-glucose-note`}
          type="text"
          className="field-input"
          placeholder="예: 식후 30분 걷기, 수면 부족"
          value={form.note}
          maxLength={500}
          onChange={(e) => set('note')(e.target.value)}
        />
      </Field>

      {formError && <p className="rounded-xl bg-spike-soft px-3.5 py-2.5 text-sm text-spike">{formError}</p>}

      <button type="submit" className="btn-primary w-full py-3 text-[15px]" disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {saving ? '저장하는 중' : '혈당 저장하기'}
      </button>
    </form>
  );
}
