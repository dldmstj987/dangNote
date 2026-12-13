import { useId, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Field, SegmentedControl, toFieldErrorMap } from './FormControls';
import { CARB_LEVELS, MEAL_TYPES } from '../../utils/constants';
import { nowTime, today } from '../../utils/format';
import { createMeal } from '../../services/api';

/** 현재 시각에 어울리는 식사 구분 */
function guessMealType() {
  const h = new Date().getHours();
  if (h < 10) return 'BREAKFAST';
  if (h < 15) return 'LUNCH';
  if (h < 17) return 'SNACK';
  return 'DINNER';
}

/** 자주 먹는 메뉴 예시 (누르면 메뉴 칸에 추가) */
const MENU_SUGGESTIONS = ['잡곡밥 반 공기', '현미밥', '된장국', '김치', '계란', '닭가슴살', '샐러드', '두부', '고구마'];

const initialState = () => ({
  mealDate: today(),
  mealTime: nowTime(),
  mealType: guessMealType(),
  menuText: '',
  carbLevel: 'MEDIUM',
  memo: '',
});

/**
 * 식단 기록 폼 (POST /api/meals).
 * @param {{ onSaved: (meal: object) => void }} props
 */
export default function MealForm({ onSaved }) {
  const uid = useId();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const addSuggestion = (word) => {
    setForm((f) => ({ ...f, menuText: f.menuText.trim() ? `${f.menuText.trim()}, ${word}` : word }));
    setErrors((e) => ({ ...e, menuText: undefined }));
  };

  /** 서버로 보내기 전 간단한 확인 */
  const validate = () => {
    const next = {};
    if (!form.mealDate) next.mealDate = '식사 날짜를 선택해 주세요.';
    if (!form.mealTime) next.mealTime = '식사 시간을 입력해 주세요.';
    if (!form.menuText.trim()) next.menuText = '무엇을 드셨는지 입력해 주세요.';
    if (form.menuText.length > 500) next.menuText = '메뉴는 500자 이하로 입력해 주세요.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSaving(true);
    try {
      const saved = await createMeal({
        mealDate: form.mealDate,
        mealTime: form.mealTime,
        mealType: form.mealType,
        menuText: form.menuText.trim(),
        carbLevel: form.carbLevel,
        memo: form.memo.trim() || null,
      });
      setForm(initialState());
      onSaved?.(saved);
    } catch (error) {
      setErrors(toFieldErrorMap(error));
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
        <Field label="날짜" htmlFor={`${uid}-meal-date`} error={errors.mealDate}>
          <input
            id={`${uid}-meal-date`}
            type="date"
            className="field-input"
            value={form.mealDate}
            max={today()}
            onChange={(e) => set('mealDate')(e.target.value)}
          />
        </Field>
        <Field label="시간" htmlFor={`${uid}-meal-time`} error={errors.mealTime}>
          <input
            id={`${uid}-meal-time`}
            type="time"
            className="field-input"
            value={form.mealTime}
            onChange={(e) => set('mealTime')(e.target.value)}
          />
        </Field>
      </div>

      <Field label="식사 구분">
        <SegmentedControl options={MEAL_TYPES} value={form.mealType} onChange={set('mealType')} ariaLabel="식사 구분" />
      </Field>

      <Field label="메뉴" htmlFor={`${uid}-meal-menu`} error={errors.menuText}>
        <textarea
          id={`${uid}-meal-menu`}
          rows={3}
          className="field-input resize-none"
          placeholder="예: 잡곡밥 반 공기, 된장국, 고등어구이, 시금치나물"
          value={form.menuText}
          maxLength={500}
          onChange={(e) => set('menuText')(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {MENU_SUGGESTIONS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => addSuggestion(word)}
              className="rounded-full border border-line px-2.5 py-1 text-xs text-slate-600 transition hover:border-brand hover:text-brand"
            >
              {word}
            </button>
          ))}
        </div>
      </Field>

      <Field label="탄수화물 양" hint="밥, 면, 빵, 떡, 단 음료가 많을수록 높게 골라 주세요.">
        <SegmentedControl
          options={CARB_LEVELS}
          value={form.carbLevel}
          onChange={set('carbLevel')}
          columns={3}
          ariaLabel="탄수화물 양"
        />
      </Field>

      <Field label="메모 (선택)" htmlFor={`${uid}-meal-memo`} error={errors.memo}>
        <input
          id={`${uid}-meal-memo`}
          type="text"
          className="field-input"
          placeholder="예: 채소 먼저 먹기, 외식"
          value={form.memo}
          maxLength={500}
          onChange={(e) => set('memo')(e.target.value)}
        />
      </Field>

      {formError && <p className="rounded-xl bg-spike-soft px-3.5 py-2.5 text-sm text-spike">{formError}</p>}

      <button type="submit" className="btn-primary w-full py-3 text-[15px]" disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {saving ? '저장하는 중' : '식단 저장하기'}
      </button>
    </form>
  );
}
