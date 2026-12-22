import { useCallback, useEffect, useState } from "react";

/*
  Loading and error state for a list (PRD 60.6, PR-416). In the UI phase it stands in for the request:
  a short load each time the list opens, and a failure when the address has ?simulate=error, so testers can
  see the error screen. With the API connected, lists use the request's own state instead.
*/
export function useListState(ms = 350) {
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const fail = attempt === 0 && new URLSearchParams(window.location.search).get("simulate") === "error";
    const timer = setTimeout(() => setState(fail ? "failed" : "ready"), ms);
    return () => clearTimeout(timer);
  }, [ms, attempt]);
  const retry = useCallback(() => {
    setState("loading");
    setAttempt((value) => value + 1);
  }, []);
  return { loading: state === "loading", failed: state === "failed", retry };
}
