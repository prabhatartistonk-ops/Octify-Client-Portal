import { useEffect, useState } from "react";

/*
  Loads data once per `key` (for example a token) and tracks loading and error.
  Results that arrive after the key has changed are ignored.
*/
export function useResource(loader, key) {
  const [result, setResult] = useState({ key: undefined, data: null, error: null });

  useEffect(() => {
    let active = true;
    loader(key)
      .then((data) => active && setResult({ key, data, error: null }))
      .catch((error) => active && setResult({ key, data: null, error }));
    return () => {
      active = false;
    };
  }, [loader, key]);

  const loading = result.key !== key;
  return { data: loading ? null : result.data, error: loading ? null : result.error, loading };
}
