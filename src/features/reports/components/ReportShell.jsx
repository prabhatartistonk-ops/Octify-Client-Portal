import { useState } from "react";
import { Download, Info, Lock } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../components/motion/Animated";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { Skeleton } from "../../../components/ui/Skeleton";
import { getCountry } from "../../../lib/countries";
import { downloadCsv } from "../../../lib/csv";
import { DEMO_WORKSPACES } from "../../../lib/demoData";
import { DOCUMENT_TYPES, SERVICES, SESSION_STATUSES } from "../../verifications/data/verificationsConfig";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { ResetButton } from "../../billing/components/Toolbar";
import { ALL, EMPTY_FILTERS, useReportFilters } from "../stores/useReportFilters";
import { RANGES } from "../utils/reportData";

const COUNTRIES = ["IN", "NG", "GH", "TZ", "JM", "US"];
const RISKS = ["Low", "Medium", "High", "Unknown"];

// Report filters (PR-328). Some reports don't use every filter, so they pass which ones to show.
export function ReportFilters({
  show = ["range", "workspace", "country", "document", "workflow", "status", "service", "risk"],
}) {
  const filters = useReportFilters((state) => state.filters);
  const setFilter = useReportFilters((state) => state.setFilter);
  const reset = useReportFilters((state) => state.reset);
  const workflows = useWorkflows().filter((item) => item.type === "kyc" && item.versions.length);
  const options = {
    range: Object.entries(RANGES).map(([value, label]) => ({ value, label })),
    workspace: DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
    country: COUNTRIES.map((code) => ({ value: code, label: getCountry(code)?.name ?? code })),
    document: Object.entries(DOCUMENT_TYPES).map(([value, item]) => ({ value, label: item.label })),
    workflow: workflows.map((item) => ({ value: item.id, label: item.name })),
    status: Object.entries(SESSION_STATUSES).map(([value, item]) => ({ value, label: item.label })),
    service: Object.entries(SERVICES).map(([value, item]) => ({ value, label: item.label })),
    risk: RISKS.map((value) => ({ value, label: value })),
  };
  const labels = {
    range: "Date",
    workspace: "Workspace",
    country: "Country",
    document: "Document",
    workflow: "Workflow",
    status: "Status",
    service: "Service",
    risk: "Risk",
  };
  const changed = show.some((key) => filters[key] !== EMPTY_FILTERS[key]);
  return (
    <div
      role="search"
      aria-label="Report filters"
      className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3"
    >
      {show.map((key) => (
        <SelectBase
          key={key}
          aria-label={labels[key]}
          size="sm"
          prefix={labels[key]}
          options={key === "range" ? options.range : [{ value: ALL, label: "All" }, ...options[key]]}
          value={filters[key]}
          onChange={(value) => setFilter({ [key]: value })}
          className="w-fit"
          menuClassName="w-60"
          searchable={["document", "workflow"].includes(key)}
        />
      ))}
      {changed && <ResetButton onClick={reset} />}
    </div>
  );
}

export function ReportLoading() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Making the report">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-24 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

// Fixed metric definitions (PR-330), shown on every report.
export function Definitions({ items }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-2xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-5 py-3.5 text-left text-sm font-semibold text-ink"
      >
        <Info className="size-4 text-muted" aria-hidden="true" />
        How these numbers are counted
        <span className="ml-auto text-xs font-normal text-muted">{open ? "Hide" : "Show"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <AnimatedCollapse>
            <dl className="grid gap-x-8 gap-y-3 border-t border-line px-5 py-4 sm:grid-cols-2">
              {items.map(([term, text]) => (
                <div key={term}>
                  <dt className="text-sm font-medium text-ink">{term}</dt>
                  <dd className="text-sm text-ink-soft">{text}</dd>
                </div>
              ))}
            </dl>
          </AnimatedCollapse>
        )}
      </AnimatePresence>
    </section>
  );
}

// Export of the report's main table (PR-329). Read Only users can't export.
export function ExportButton({ canExport, name, rows }) {
  if (!canExport)
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <Lock className="size-3.5" aria-hidden="true" />
        Export not allowed for your role
      </span>
    );
  return (
    <Button size="sm" variant="outline" disabled={rows.length < 2} onClick={() => downloadCsv(name, rows)}>
      <Download className="size-4" aria-hidden="true" />
      Export CSV
    </Button>
  );
}

export function LockedReport() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
      <Lock className="size-6 text-muted" aria-hidden="true" />
      <p className="font-semibold">This report isn't available for your role</p>
      <p className="max-w-sm text-sm text-muted">Ask an Admin if you need it.</p>
    </div>
  );
}
