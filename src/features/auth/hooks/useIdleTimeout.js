import { useCallback, useEffect, useRef, useState } from "react";

const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
const CHECK_INTERVAL_MS = 1000;

export function useIdleTimeout({ timeoutSeconds, warningSeconds, onTimeout, enabled = true }) {
  const lastActive = useRef(0);
  const [warning, setWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(warningSeconds);
  const warningRef = useRef(false);

  const stayActive = useCallback(() => {
    lastActive.current = Date.now();
    warningRef.current = false;
    setWarning(false);
    setSecondsLeft(warningSeconds);
  }, [warningSeconds]);

  useEffect(() => {
    if (!enabled) return undefined;
    lastActive.current = Date.now();
    const markActive = () => {
      if (!warningRef.current) lastActive.current = Date.now();
    };
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, markActive, { passive: true }));

    const timer = setInterval(() => {
      const idleSeconds = (Date.now() - lastActive.current) / 1000;
      const left = Math.ceil(timeoutSeconds - idleSeconds);
      if (left <= 0) {
        clearInterval(timer);
        onTimeout();
        return;
      }
      if (left <= warningSeconds) {
        warningRef.current = true;
        setWarning(true);
        setSecondsLeft(left);
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, markActive));
      clearInterval(timer);
    };
  }, [enabled, onTimeout, timeoutSeconds, warningSeconds]);

  return { warning, secondsLeft, stayActive };
}
