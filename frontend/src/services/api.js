/**
 * 백엔드 REST API 통신 모듈.
 * 모든 요청은 request()를 거치며, 실패 시 ApiError를 던진다.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

/** 요청 제한 시간 (밀리초) */
const TIMEOUT_MS = 10000;

/**
 * API 오류.
 * status가 0이면 서버에 연결하지 못한 경우다.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', fieldErrors = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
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
 * @param {{ method?: string, body?: object, params?: object }} options
 */
async function request(path, { method = 'GET', body, params } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${buildQuery(params)}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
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
    throw new ApiError(data?.message || `요청을 처리하지 못했습니다. (오류 코드 ${response.status})`, {
      status: response.status,
      code: data?.error || 'HTTP_ERROR',
      fieldErrors: data?.fieldErrors || [],
    });
  }

  return data;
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
 * 최근 7일 샘플 데이터 생성.
 * @param {boolean} reset true면 기존 기록을 모두 지우고 새로 생성
 */
export function seedSampleData(reset = false) {
  return request('/api/dev/seed', { method: 'POST', params: { reset } });
}
