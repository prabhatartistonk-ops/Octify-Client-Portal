import { useMemo, useState } from "react";
import { useRecords } from "../../verifications/hooks/useRecords";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { useReportFilters } from "../stores/useReportFilters";
import { applyFilters, enrich } from "../utils/reportData";

// Verification records after the report filters, with the extra report fields filled in.
export function useReportRecords() {
  const records = useRecords();
  const workflows = useWorkflows();
  const filters = useReportFilters((state) => state.filters);
  const [now] = useState(() => Date.now());
  const stepsOf = useMemo(() => {
    const map = Object.fromEntries(workflows.map((item) => [item.id, item.config.steps.map((entry) => entry.key)]));
    return (id) => map[id];
  }, [workflows]);
  const enriched = useMemo(() => records.map(enrich), [records]);
  const list = useMemo(() => applyFilters(enriched, filters, stepsOf, now), [enriched, filters, stepsOf, now]);
  return { list, filters, now, stepsOf, workflows };
}
