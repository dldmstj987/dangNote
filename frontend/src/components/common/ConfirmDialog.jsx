import { Loader2 } from 'lucide-react';
import Sheet from './Sheet';

/**
 * 확인/취소 대화상자.
 * danger가 true면 확인 버튼을 경고색으로 표시한다.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = '확인',
  cancelText = '취소',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  return (
    <Sheet
      open={open}
      onClose={loading ? () => {} : onCancel}
      title={title}
      maxWidth="md:max-w-sm"
      footer={
        <div className="flex gap-2">
          <button type="button" className="btn-secondary flex-1" onClick={onCancel} disabled={loading}>
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={
              danger
                ? 'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-spike px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800 disabled:opacity-60'
                : 'btn-primary flex-1'
            }
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {confirmText}
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed break-keep text-slate-600">{message}</p>
      {children}
    </Sheet>
  );
}
