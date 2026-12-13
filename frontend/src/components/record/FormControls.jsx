/**
 * 빠른 기록 폼에서 공통으로 쓰는 입력 요소.
 */

/** 라벨과 오류 메시지를 감싸는 필드 */
export function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1 text-xs text-spike">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

/**
 * 여러 항목 중 하나를 고르는 버튼 묶음.
 * @param {{ options: {value:string,label:string}[], value: string, onChange: (v:string)=>void, columns?: number }} props
 */
export function SegmentedControl({ options, value, onChange, columns = 4, ariaLabel }) {
  const gridClass = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5' }[columns] || 'grid-cols-4';
  return (
    <div className={`grid gap-1.5 ${gridClass}`} role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`rounded-xl border px-2 py-2.5 text-sm font-semibold break-keep transition ${
              selected
                ? 'border-brand bg-brand-soft text-brand'
                : 'border-line bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** 서버의 fieldErrors 배열을 { 필드명: 메시지 } 객체로 변환 */
export function toFieldErrorMap(error) {
  const map = {};
  (error?.fieldErrors || []).forEach((fe) => {
    if (!map[fe.field]) map[fe.field] = fe.message;
  });
  return map;
}
