import { useState } from 'react';
import { DatabaseZap } from 'lucide-react';
import ConfirmDialog from '../common/ConfirmDialog';
import { useToast } from '../common/Toast';
import { seedSampleData } from '../../services/api';

/**
 * [7일 샘플 데이터 생성] 버튼.
 * 확인 창에서 기존 기록을 지울지 고른 뒤 POST /api/dev/seed를 호출한다.
 */
export default function SeedDataButton({ onSeeded, className = '' }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reset, setReset] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const result = await seedSampleData(reset);
      toast.success(`샘플 데이터를 만들었습니다. 식단 ${result.mealCount}건, 혈당 ${result.glucoseCount}건`);
      setOpen(false);
      onSeeded?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" className={`btn-secondary ${className}`} onClick={() => setOpen(true)}>
        <DatabaseZap className="h-4 w-4 text-brand" aria-hidden />
        7일 샘플 데이터 생성
      </button>

      <ConfirmDialog
        open={open}
        title="7일 샘플 데이터 생성"
        message="최근 7일 동안의 한국 식단과 혈당 기록 예시를 한 번에 만듭니다. 화면 구성을 확인하거나 기능을 체험할 때 사용해 주세요."
        confirmText="생성하기"
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      >
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line p-3">
          <input
            type="checkbox"
            checked={reset}
            onChange={(e) => setReset(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand"
          />
          <span className="text-sm">
            <span className="font-medium text-slate-700">내 기존 기록을 모두 지우고 새로 만들기</span>
            <span className="mt-0.5 block text-xs text-slate-500">
              해제하면 기존 기록에 샘플이 추가되어 같은 내용이 중복될 수 있습니다.
            </span>
          </span>
        </label>
      </ConfirmDialog>
    </>
  );
}
