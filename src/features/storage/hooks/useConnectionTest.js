import { useState } from "react";
import { CONNECTION_TESTS } from "../data/storageConfig";

// Runs the checks one by one. failAt: id of the check that fails, or null.
export function useConnectionTest() {
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(false);
  const run = (failAt, onDone) => {
    const failIndex = failAt ? CONNECTION_TESTS.findIndex((item) => item.id === failAt) : -1;
    const last = failIndex >= 0 ? failIndex : CONNECTION_TESTS.length - 1;
    setRunning(true);
    setResults({});
    CONNECTION_TESTS.slice(0, last + 1).forEach((test, index) => {
      setTimeout(() => setResults((current) => ({ ...current, [test.id]: "running" })), index * 380);
      setTimeout(
        () => {
          setResults((current) => ({ ...current, [test.id]: index === failIndex ? "fail" : "pass" }));
          if (index === last) {
            setRunning(false);
            onDone?.(failIndex < 0);
          }
        },
        index * 380 + 340,
      );
    });
  };
  return { results, running, run, reset: () => setResults({}) };
}
