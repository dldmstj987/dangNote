import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 비동기 데이터 조회 훅.
 * 의존값이 바뀌면 다시 조회하고, 늦게 도착한 이전 응답은 무시한다.
 *
 * @param {() => Promise<any>} fetcher 데이터를 가져오는 함수
 * @param {any[]} deps 다시 조회할 기준 값 목록
 * @returns {{ data: any, loading: boolean, error: Error|null, reload: () => Promise<void> }}
 */
export default function useAsyncData(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

  const reload = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await run();
      if (id === requestId.current) setData(result);
    } catch (err) {
      if (id === requestId.current) setError(err);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [run]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
