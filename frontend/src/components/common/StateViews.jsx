import { AlertCircle, Inbox, Loader2, RotateCw } from 'lucide-react';

/** 로딩 중 표시 */
export function LoadingState({ message = '불러오는 중입니다', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 py-10 text-sm text-slate-500 ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

/** 오류 표시와 다시 시도 버튼 */
export function ErrorState({ error, onRetry, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-4 py-8 text-center ${className}`}>
      <AlertCircle className="h-7 w-7 text-spike" aria-hidden />
      <p className="max-w-sm text-sm text-slate-600">{error?.message || '데이터를 불러오지 못했습니다.'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary py-2">
          <RotateCw className="h-4 w-4" aria-hidden />
          다시 시도
        </button>
      )}
    </div>
  );
}

/** 데이터가 없을 때 표시 */
export function EmptyState({ title = '기록이 없습니다', description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 px-4 py-10 text-center ${className}`}>
      <Inbox className="h-7 w-7 text-slate-300" aria-hidden />
      <p className="text-sm font-medium text-slate-600">{title}</p>
      {description && <p className="max-w-xs text-xs text-slate-400">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** 카드 머리글 */
export function CardHeader({ icon: Icon, title, description, right }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div className="flex min-w-0 items-start gap-2.5">
        {Icon && (
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold text-slate-800">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}
