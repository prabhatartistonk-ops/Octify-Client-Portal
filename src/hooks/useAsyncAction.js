import { useCallback, useEffect, useRef, useState } from "react";

/*
  Runs an async function and tracks loading and error.
  run() resolves to { ok: true, data } or { ok: false, error }; the error is also kept in state.
  Ignores a second call while one is still running, so a double click can't submit twice.
*/
export function useAsyncAction(action) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const running = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (...args) => {
      if (running.current) return { ok: false, error: null };
      running.current = true;
      setLoading(true);
      setError(null);
      try {
        const data = await action(...args);
        return { ok: true, data };
      } catch (caught) {
        if (mounted.current) setError(caught);
        return { ok: false, error: caught };
      } finally {
        running.current = false;
        if (mounted.current) setLoading(false);
      }
    },
    [action],
  );

  const reset = useCallback(() => setError(null), []);

  return { run, loading, error, reset };
}
