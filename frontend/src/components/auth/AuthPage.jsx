import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Droplet, KeyRound, Loader2, Lock, UserPlus } from 'lucide-react';
import { getRememberedCode, login, setRememberedCode, signup } from '../../services/api';

/** 숫자만 남기고 4자리로 자른다 */
const onlyPin = (value) => value.replace(/\D/g, '').slice(0, 4);

/** 잠금 해제 시각을 "14:05" 형태로 */
function formatClock(isoText) {
  const d = new Date(isoText);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * 로그인/가입 화면.
 * - 로그인: 고유번호 + 4자리 비밀번호. 이 기기에서 로그인한 적이 있으면 고유번호는 기억해 둔다.
 * - 가입: 비밀번호를 정하면 고유번호가 발급되고, 발급 화면에서 번호를 확인한 뒤 시작한다.
 *
 * @param {{ onAuthenticated: (member: object) => void, notice?: string }} props
 */
export default function AuthPage({ onAuthenticated, notice }) {
  const [mode, setMode] = useState('login');
  const [issued, setIssued] = useState(null);

  if (issued) {
    return (
      <AuthLayout>
        <IssuedCode member={issued} onStart={() => onAuthenticated(issued)} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="로그인 또는 가입">
        {[
          { key: 'login', label: '로그인' },
          { key: 'signup', label: '처음 사용하기' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={mode === tab.key}
            onClick={() => setMode(tab.key)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === tab.key ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && mode === 'login' && (
        <p className="mb-4 rounded-xl bg-caution-soft px-3.5 py-2.5 text-sm text-caution">{notice}</p>
      )}

      {mode === 'login' ? (
        <LoginForm onAuthenticated={onAuthenticated} />
      ) : (
        <SignupForm onIssued={(member) => setIssued(member)} />
      )}
    </AuthLayout>
  );
}

/** 화면 가운데 카드 레이아웃 */
function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen items-start justify-center bg-canvas px-4 py-10 md:items-center">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
            <Droplet className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">당노트</h1>
          <p className="text-sm text-slate-500">혈당과 식단을 한곳에 기록하세요</p>
        </div>
        <div className="card p-5 md:p-6">{children}</div>
      </div>
    </div>
  );
}

/** 4자리 비밀번호 입력칸 */
function PinInput({ id, value, onChange, autoFocus, autoComplete, disabled, inputRef }) {
  return (
    <input
      ref={inputRef}
      id={id}
      type="password"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(onlyPin(e.target.value))}
      placeholder="숫자 4자리"
      className="field-input text-center text-xl tracking-[0.6em] placeholder:text-base placeholder:tracking-normal disabled:bg-slate-50"
    />
  );
}

/** 로그인 폼 */
function LoginForm({ onAuthenticated }) {
  const ids = useId();
  const remembered = getRememberedCode();
  const [useRemembered, setUseRemembered] = useState(Boolean(remembered));
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const pinRef = useRef(null);

  const memberCode = useRemembered ? remembered : code.trim();
  const locked = lockedUntil && new Date(lockedUntil) > new Date();

  // 잠금 시각이 지나면 자동으로 잠금 표시를 푼다
  useEffect(() => {
    if (!lockedUntil) return undefined;
    const ms = new Date(lockedUntil).getTime() - Date.now();
    if (ms <= 0) {
      setLockedUntil(null);
      return undefined;
    }
    const timer = setTimeout(() => {
      setLockedUntil(null);
      setError(null);
    }, ms + 500);
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const submit = async (pinValue = pin) => {
    if (submitting || locked) return;
    if (!memberCode) {
      setError('고유번호를 입력해 주세요.');
      return;
    }
    if (pinValue.length !== 4) {
      setError('비밀번호 숫자 4자리를 입력해 주세요.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await login({ memberCode, pin: pinValue });
      onAuthenticated(result.member);
    } catch (e) {
      setPin('');
      if (e.code === 'ACCOUNT_LOCKED') {
        setLockedUntil(e.lockedUntil);
      }
      setError(e.message);
      setSubmitting(false);
      // 다시 입력하기 쉽도록 비밀번호 칸으로 돌아간다
      setTimeout(() => pinRef.current?.focus(), 0);
    }
  };

  const handlePinChange = (next) => {
    setPin(next);
    if (error && !locked) setError(null);
    // 4자리를 다 입력하면 바로 로그인한다
    if (next.length === 4 && memberCode) submit(next);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-4"
      noValidate
    >
      {useRemembered ? (
        <div>
          <span className="field-label">고유번호</span>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-slate-50 px-3.5 py-2.5">
            <span className="font-mono text-[15px] font-semibold tracking-wide text-slate-800">{remembered}</span>
            <button
              type="button"
              className="shrink-0 text-xs font-semibold text-brand hover:underline"
              onClick={() => {
                setUseRemembered(false);
                setError(null);
                setLockedUntil(null);
              }}
            >
              다른 번호로 로그인
            </button>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor={`${ids}-code`} className="field-label">
            고유번호
          </label>
          <input
            id={`${ids}-code`}
            type="text"
            autoComplete="username"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
              setLockedUntil(null);
            }}
            placeholder="DN-XXXX-XXXX"
            className="field-input font-mono tracking-wide uppercase"
          />
          {remembered && (
            <button
              type="button"
              className="mt-1.5 text-xs font-semibold text-brand hover:underline"
              onClick={() => {
                setUseRemembered(true);
                setError(null);
                setLockedUntil(null);
                // 기억된 번호로 바꾸면 바로 비밀번호를 입력할 수 있게 한다
                setTimeout(() => pinRef.current?.focus(), 0);
              }}
            >
              {remembered}(으)로 로그인
            </button>
          )}
        </div>
      )}

      <div>
        <label htmlFor={`${ids}-pin`} className="field-label">
          비밀번호
        </label>
        <PinInput
          id={`${ids}-pin`}
          inputRef={pinRef}
          value={pin}
          onChange={handlePinChange}
          autoFocus={useRemembered}
          autoComplete="current-password"
          disabled={submitting || locked}
        />
      </div>

      {error && (
        <p
          className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm ${
            locked ? 'bg-spike-soft text-spike' : 'bg-caution-soft text-caution'
          }`}
          role="alert"
        >
          {locked ? (
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>
            {error}
            {locked && formatClock(lockedUntil) && (
              <span className="mt-0.5 block text-xs">{formatClock(lockedUntil)} 이후에 다시 시도할 수 있습니다.</span>
            )}
          </span>
        </p>
      )}

      <button type="submit" className="btn-primary w-full py-3" disabled={submitting || locked}>
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <KeyRound className="h-4 w-4" aria-hidden />}
        {locked ? '잠시 후 다시 시도해 주세요' : '로그인'}
      </button>

      <p className="text-center text-xs text-slate-400">비밀번호를 5번 틀리면 10분 동안 로그인할 수 없습니다.</p>
    </form>
  );
}

/** 가입 폼 */
function SignupForm({ onIssued }) {
  const ids = useId();
  const [nickname, setNickname] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (pin.length !== 4) {
      setError('비밀번호를 숫자 4자리로 정해 주세요.');
      return;
    }
    if (pin !== pinConfirm) {
      setError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await signup({ pin, nickname: nickname.trim() || null });
      onIssued(result.member);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <p className="rounded-xl bg-brand-soft/60 px-3.5 py-2.5 text-sm text-brand">
        비밀번호를 정하면 나만의 고유번호가 발급됩니다. 다른 기기에서는 고유번호와 비밀번호로 로그인합니다.
      </p>

      <div>
        <label htmlFor={`${ids}-name`} className="field-label">
          이름 <span className="font-normal text-slate-400">(선택)</span>
        </label>
        <input
          id={`${ids}-name`}
          type="text"
          maxLength={30}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="예: 홍길동"
          className="field-input"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <label htmlFor={`${ids}-pin`} className="field-label">
            비밀번호
          </label>
          <PinInput
            id={`${ids}-pin`}
            value={pin}
            onChange={(v) => {
              setPin(v);
              setError(null);
            }}
            autoComplete="new-password"
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${ids}-pin2`} className="field-label">
            비밀번호 확인
          </label>
          <PinInput
            id={`${ids}-pin2`}
            value={pinConfirm}
            onChange={(v) => {
              setPinConfirm(v);
              setError(null);
            }}
            autoComplete="new-password"
          />
        </div>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-xl bg-caution-soft px-3.5 py-2.5 text-sm text-caution" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <UserPlus className="h-4 w-4" aria-hidden />}
        고유번호 발급받기
      </button>
    </form>
  );
}

/** 가입 직후 발급된 고유번호 안내 */
function IssuedCode({ member, onStart }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(member.memberCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5 text-center">
      <div>
        <p className="text-sm font-semibold text-slate-700">
          {member.nickname ? `${member.nickname}님의 고유번호가 발급되었습니다` : '고유번호가 발급되었습니다'}
        </p>
        <p className="mt-3 rounded-2xl border-2 border-dashed border-brand/40 bg-brand-soft/40 px-4 py-5 font-mono text-2xl font-bold tracking-wider text-brand">
          {member.memberCode}
        </p>
        <button type="button" onClick={copy} className="btn-secondary mt-3 py-2">
          {copied ? <Check className="h-4 w-4 text-normal" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied ? '복사했습니다' : '번호 복사'}
        </button>
      </div>

      <p className="rounded-xl bg-caution-soft px-3.5 py-2.5 text-left text-sm text-caution">
        고유번호를 잊으면 기록을 다시 찾을 수 없습니다. 메모해 두거나 화면을 캡처해 두세요. 이 기기에서는 번호를 기억해 두어 다음부터 비밀번호만 입력하면 됩니다.
      </p>

      <button
        type="button"
        className="btn-primary w-full py-3"
        onClick={() => {
          setRememberedCode(member.memberCode);
          onStart();
        }}
      >
        기록 시작하기
      </button>
    </div>
  );
}
