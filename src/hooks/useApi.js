import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";

/** GET `path` with `params`; refetches when they change. Skips when path is falsy. */
export function useApi(path, params) {
  const key = path ? `${path}?${JSON.stringify(params || {})}` : null;
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!key) return undefined;
    let ignore = false;
    api
      .get(path, { params })
      .then((res) => !ignore && setResult({ key, data: res.data, error: null }))
      .catch((err) => !ignore && setResult({ key, data: null, error: errorMessage(err) }));
    return () => {
      ignore = true;
    };
    // `params` is covered by `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const ready = key !== null && result.key === key;
  return {
    data: ready ? result.data : null,
    error: ready ? result.error : null,
    loading: key !== null && !ready,
    reload,
  };
}
