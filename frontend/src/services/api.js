/**
 * 백엔드 REST API 통신 모듈.
 * 모든 요청은 request()를 거치며, 실패 시 ApiError를 던진다.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

/** 요청 제한 시간 (밀리초) */
const TIMEOUT_MS = 10000;

/* ---------------------------------------------------------------
 * 로그인 토큰 / 고유번호 보관 (로그인 유지)
 * ------------------------------------------------------------- */

const TOKEN_KEY = 'dangnote.token';
const MEMBER_CODE_KEY = 'dangnote.memberCode';

/** 토큰이 만료되거나 무효가 되었을 때 window에 보내는 이벤트 이름 */
export const UNAUTHORIZED_EVENT = 'dangnote:unauthorized';

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 무시한다
  }
}

export const getToken = () => readStorage(TOKEN_KEY);
export const setToken = (token) => writeStorage(TOKEN_KEY, token);

/** 이 기기에 기억해 둔 고유번호 (다음 로그인 때 비밀번호만 입력하도록) */
export const getRememberedCode = () => readStorage(MEMBER_CODE_KEY);
export const setRememberedCode = (code) => writeStorage(MEMBER_CODE_KEY, code);

/**
 * API 오류.
 * status가 0이면 서버에 연결하지 못한 경우다.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', fieldErrors = [], remainingAttempts = null, lockedUntil = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    // 로그인 실패 시 잠기기 전까지 남은 횟수, 잠금 시 해제 시각
    this.remainingAttempts = remainingAttempts;
    this.lockedUntil = lockedUntil;
  }
}

/** 쿼리 문자열 생성 (값이 비어 있는 항목은 제외) */
function buildQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

/**
 * 공통 요청 함수.
 * @param {string} path API 경로 (예: /api/meals)
 * @param {{ method?: string, body?: object, params?: object, auth?: boolean }} options
 *        auth가 true(기본값)면 저장된 토큰을 Authorization 헤더에 싣는다.
 */
async function request(path, { method = 'GET', body, params, auth = true } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${buildQuery(params)}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const message =
      error.name === 'AbortError'
        ? '서버 응답이 너무 늦습니다. 잠시 후 다시 시도해 주세요.'
        : '서버에 연결할 수 없습니다. 백엔드(http://localhost:8080)가 실행 중인지 확인해 주세요.';
    throw new ApiError(message, { status: 0, code: 'NETWORK_ERROR' });
  } finally {
    clearTimeout(timer);
  }

  // 204 No Content 등 본문이 없는 응답
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    // 로그인이 필요한 요청에서 401이 오면 토큰을 지우고 앱에 알려 로그인 화면으로 돌아가게 한다
    if (response.status === 401 && auth) {
      setToken(null);
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT, { detail: { message: data?.message } }));
    }
    throw new ApiError(data?.message || `요청을 처리하지 못했습니다. (오류 코드 ${response.status})`, {
      status: response.status,
      code: data?.error || 'HTTP_ERROR',
      fieldErrors: data?.fieldErrors || [],
      remainingAttempts: data?.remainingAttempts ?? null,
      lockedUntil: data?.lockedUntil ?? null,
    });
  }

  return data;
}

/* ---------------------------------------------------------------
 * 회원 / 로그인 API
 * ------------------------------------------------------------- */

/** 가입과 로그인 성공 시 토큰과 고유번호를 저장한다. */
function saveSession(result) {
  setToken(result.token);
  setRememberedCode(result.member.memberCode);
  return result;
}

/** 가입: 고유번호를 발급받고 바로 로그인된다. */
export async function signup({ pin, nickname }) {
  const result = await request('/api/auth/signup', { method: 'POST', body: { pin, nickname }, auth: false });
  return saveSession(result);
}

/** 로그인 */
export async function login({ memberCode, pin }) {
  const result = await request('/api/auth/login', { method: 'POST', body: { memberCode, pin }, auth: false });
  return saveSession(result);
}

/** 내 정보 (저장된 토큰이 아직 유효한지 확인할 때 사용) */
export function getMe() {
  return request('/api/auth/me');
}

/** 로그아웃: 서버의 토큰을 무효화하고 이 기기의 토큰을 지운다. (고유번호는 기억해 둔다) */
export async function logout() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } finally {
    setToken(null);
  }
}

/* ---------------------------------------------------------------
 * 식단 API
 * ------------------------------------------------------------- */

/** 식단 등록 */
export function createMeal(payload) {
  return request('/api/meals', { method: 'POST', body: payload });
}

/** 기간별 식단 조회 (날짜 형식: YYYY-MM-DD) */
export function getMeals(startDate, endDate) {
  return request('/api/meals', { params: { startDate, endDate } });
}

/** 식단 삭제 (연결된 혈당 기록은 남고 연결만 해제됨) */
export function deleteMeal(id) {
  return request(`/api/meals/${id}`, { method: 'DELETE' });
}

/* ---------------------------------------------------------------
 * 혈당 API
 * ------------------------------------------------------------- */

/** 혈당 등록 (판정 결과는 서버에서 자동 계산) */
export function createGlucose(payload) {
  return request('/api/glucose', { method: 'POST', body: payload });
}

/** 기간별 혈당 조회 */
export function getGlucoseLogs(startDate, endDate) {
  return request('/api/glucose', { params: { startDate, endDate } });
}

/** 혈당 삭제 */
export function deleteGlucose(id) {
  return request(`/api/glucose/${id}`, { method: 'DELETE' });
}

/* ---------------------------------------------------------------
 * 대시보드 / 개발용 API
 * ------------------------------------------------------------- */

/** 최근 N일 대시보드 요약 */
export function getDashboardSummary(days = 7) {
  return request('/api/dashboard/summary', { params: { days } });
}

/**
 * 내 기록으로 최근 7일 샘플 데이터 생성.
 * @param {boolean} reset true면 내 기존 기록을 모두 지우고 새로 생성 (다른 회원 기록은 그대로)
 */
export function seedSampleData(reset = false) {
  return request('/api/dev/seed', { method: 'POST', params: { reset } });
}
