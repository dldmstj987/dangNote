import { useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import { useToast } from '../common/Toast';
import { deleteGlucose, deleteMeal } from '../../services/api';
import { MEAL_TYPES, labelOf } from '../../utils/constants';
import { formatDateLong, formatTimeKorean } from '../../utils/format';

/**
 * 기록 삭제 확인 흐름을 묶은 훅.
 * requestDelete(item)으로 확인 창을 띄우고, 확인하면 API를 호출한 뒤 onDeleted를 부른다.
 *
 * @param {() => void} onDeleted 삭제 성공 후 호출 (목록 새로고침 등)
 * @returns {{ requestDelete: Function, dialog: JSX.Element }}
 */
export default function useDeleteRecord(onDeleted) {
  const toast = useToast();
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(false);

  const isMeal = target?.kind === 'meal';

  const describe = () => {
    if (!target) return '';
    const d = target.data;
    if (isMeal) {
      return `${formatDateLong(d.mealDate)} ${formatTimeKorean(d.mealTime)} ${labelOf(MEAL_TYPES, d.mealType)} 식단(${d.menuText})을 삭제할까요? 이 식단과 연결된 혈당 기록은 그대로 남고 연결만 해제됩니다.`;
    }
    return `${formatDateLong(d.measuredDate)} ${formatTimeKorean(d.measuredTime)}에 측정한 혈당 ${d.glucoseValue} mg/dL 기록을 삭제할까요?`;
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (isMeal) await deleteMeal(target.data.id);
      else await deleteGlucose(target.data.id);
      toast.success(isMeal ? '식단 기록을 삭제했습니다.' : '혈당 기록을 삭제했습니다.');
      setTarget(null);
      onDeleted?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const dialog = (
    <ConfirmDialog
      open={Boolean(target)}
      title={isMeal ? '식단 기록 삭제' : '혈당 기록 삭제'}
      message={`${describe()} 삭제한 기록은 되돌릴 수 없습니다.`}
      confirmText="삭제하기"
      danger
      loading={loading}
      onConfirm={handleConfirm}
      onCancel={() => setTarget(null)}
    />
  );

  return { requestDelete: setTarget, dialog };
}
