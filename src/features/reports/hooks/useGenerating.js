import { useEffect, useState } from "react";
import { useReportFilters } from "../stores/useReportFilters";

// Shows a loading state each time the filters change, so a new report is clearly being made (PRD 60.6).
export function useGenerating() {
  const filters = useReportFilters((state) => state.filters);
  const key = JSON.stringify(filters);
  const [ready, setReady] = useState(key);
  useEffect(() => {
    const timer = setTimeout(() => setReady(key), 450);
    return () => clearTimeout(timer);
  }, [key]);
  return ready !== key;
}
