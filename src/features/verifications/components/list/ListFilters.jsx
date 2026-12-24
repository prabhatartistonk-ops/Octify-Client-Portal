import { useState } from "react";
import {
  CalendarDays,
  CircleDot,
  FileText,
  Globe,
  Layers,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  UserRound,
  Workflow,
} from "lucide-react";
import { SelectBase } from "../../../../components/ui/Select";
import { COUNTRY_OPTIONS } from "../../../../lib/countries";
import { DEMO_TEAM, DEMO_WORKFLOWS, DEMO_WORKSPACES } from "../../../../lib/demoData";
import { cn } from "../../../../lib/utils";
import {
  DATE_RANGE_OPTIONS,
  DOCUMENT_OPTIONS,
  RISK_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "../../data/verificationsConfig";
import { ALL, withAll } from "./listViews";

const pill = "w-fit max-w-full";

// Date, status, workflow and country filters, search, and "More filters" for risk, document, workspace and reviewer.
export function ListFilters({ filters, onFilter, workspace, onWorkspace, workspaceChosen, changed, onReset, access }) {
  const [moreFilters, setMoreFilters] = useState(false);
  const set = (key) => (value) => onFilter(key, value);
  const extraActive = ["risk", "documentType", "reviewer"].some((key) => filters[key] !== "all") || workspaceChosen;
  return (
    <div role="search" className="flex flex-col gap-2 border-b border-line px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-center gap-2">
        <SelectBase
          aria-label="Date range"
          size="sm"
          startIcon={<CalendarDays className="size-4" />}
          options={DATE_RANGE_OPTIONS}
          value={filters.range}
          onChange={set("range")}
          className={pill}
          menuClassName="w-48"
        />
        <SelectBase
          aria-label="Status"
          size="sm"
          prefix="Status"
          startIcon={<CircleDot className="size-4" />}
          options={withAll(STATUS_FILTER_OPTIONS, "All statuses")}
          value={filters.status}
          onChange={set("status")}
          className={pill}
          menuClassName="w-64"
        />
        <SelectBase
          aria-label="Workflow"
          size="sm"
          prefix="Workflow"
          startIcon={<Workflow className="size-4" />}
          options={withAll(
            DEMO_WORKFLOWS.map((item) => ({ value: item.id, label: item.name })),
            "All workflows",
          )}
          value={filters.workflow}
          onChange={set("workflow")}
          className={pill}
          menuClassName="w-60"
        />
        <SelectBase
          aria-label="Country"
          size="sm"
          prefix="Country"
          searchable
          startIcon={<Globe className="size-4" />}
          options={withAll(COUNTRY_OPTIONS, "All countries")}
          value={filters.country}
          onChange={set("country")}
          className={pill}
          menuClassName="w-60"
        />
        <button
          type="button"
          onClick={() => setMoreFilters((value) => !value)}
          aria-expanded={moreFilters}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full border border-dashed px-3.5 text-sm font-medium",
            extraActive ? "border-brand text-brand-fg" : "border-line-strong text-ink-soft hover:text-ink",
          )}
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          More filters
        </button>
        {changed && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
        <label className="relative w-full sm:ml-auto sm:w-80">
          <span className="sr-only">
            Search by session ID, customer reference{access.canSeeCustomer ? " or customer name" : ""}
          </span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => set("query")(event.target.value)}
            placeholder={access.canSeeCustomer ? "Name, reference or session ID" : "Reference or session ID"}
            className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
          />
        </label>
      </div>
      {moreFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <SelectBase
            aria-label="Risk level"
            size="sm"
            prefix="Risk"
            startIcon={<ShieldAlert className="size-4" />}
            options={withAll(RISK_OPTIONS, "All risk levels")}
            value={filters.risk}
            onChange={set("risk")}
            className={pill}
            menuClassName="w-48"
          />
          <SelectBase
            aria-label="Document type"
            size="sm"
            prefix="Document"
            startIcon={<FileText className="size-4" />}
            options={withAll(DOCUMENT_OPTIONS, "All documents")}
            value={filters.documentType}
            onChange={set("documentType")}
            className={pill}
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Workspace"
            size="sm"
            prefix="Workspace"
            startIcon={<Layers className="size-4" />}
            options={withAll(
              DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
              "All workspaces",
            )}
            value={workspace}
            onChange={onWorkspace}
            className={pill}
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Reviewer"
            size="sm"
            prefix="Reviewer"
            startIcon={<UserRound className="size-4" />}
            options={[
              { ...ALL, label: "Any reviewer" },
              { value: "none", label: "No reviewer" },
              ...DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role)).map((member) => ({
                value: member.id,
                label: member.name,
              })),
            ]}
            value={filters.reviewer}
            onChange={set("reviewer")}
            className={pill}
            menuClassName="w-56"
          />
        </div>
      )}
    </div>
  );
}
