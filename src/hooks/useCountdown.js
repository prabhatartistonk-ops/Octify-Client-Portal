import { useCallback, useEffect, useState } from "react";

const TICK_MS = 1000;

function createTimer(seconds) {
  const now = Date.now();
  return { now, endsAt: seconds > 0 ? now + seconds * 1000 : null };
}

/*
  Counts down from `seconds`. Uses an end time, so it stays correct
  if the tab sleeps. restart() starts again; restart(0) stops it.
*/
export function useCountdown(seconds) {
  const [timer, setTimer] = useState(() => createTimer(seconds));
  const remaining = timer.endsAt ? Math.max(0, Math.ceil((timer.endsAt - timer.now) / 1000)) : 0;

  useEffect(() => {
    if (!timer.endsAt || timer.now >= timer.endsAt) return undefined;
    const timeout = setTimeout(() => {
      setTimer((current) => ({ ...current, now: Date.now() }));
    }, TICK_MS);
    return () => clearTimeout(timeout);
  }, [timer.endsAt, timer.now]);

  const restart = useCallback((nextSeconds = seconds) => setTimer(createTimer(nextSeconds)), [seconds]);

  return { remaining, isDone: remaining === 0, restart };
}
