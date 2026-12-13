import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * 반응형 오버레이 창.
 * 모바일에서는 아래에서 올라오는 바텀 시트, PC(md 이상)에서는 가운데 모달로 표시된다.
 */
export default function Sheet({ open, onClose, title, children, footer, maxWidth = 'md:max-w-lg' }) {
  // 열려 있는 동안 배경 스크롤 잠금과 ESC 닫기
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={title}>
      {/* 배경 */}
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 animate-fade-in cursor-default bg-slate-900/40"
        onClick={onClose}
      />
      {/* 본문 */}
      <div
        className={`relative flex max-h-[92vh] w-full animate-sheet-up flex-col rounded-t-3xl bg-white shadow-xl md:animate-fade-in md:rounded-2xl ${maxWidth}`}
      >
        {/* 모바일 손잡이 */}
        <div className="flex justify-center pt-2.5 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-slate-200" />
        </div>
        <div className="flex items-center justify-between px-5 pt-3 pb-2 md:pt-5">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="pb-safe border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}
