import { useEffect, useState } from "react";

/*
  True for a moment after a list first opens, standing in for data retrieval in the UI phase (PRD 60.6).
  With the API connected, lists use the request's own loading state instead.
*/
export function useFirstLoad(ms = 350) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return !ready;
}
