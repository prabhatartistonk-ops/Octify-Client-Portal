import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  Download,
  Globe,
  List,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  UserRound,
  Workflow,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { SelectBase } from "../../../components/ui/Select";
import { getCountry } from "../../../lib/countries";
import { DEMO_TEAM, memberName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { ExportModal } from "../../verifications/components/ExportModal";
import { DATE_RANGE_OPTIONS } from "../../verifications/data/verificationsConfig";
import { KybStatusBadge } from "../components/BusinessBadges";
import { NewBusinessModal } from "../components/NewBusinessModal";
import { KYB_EXPORT_FIELDS, KYB_STATUSES } from "../data/businessConfig";
import { useStartableWorkflows, workflowName as kybWorkflowName } from "../../workflows/stores/useWorkflowsStore";
import { useBusinessCases } from "../stores/useBusinessStore";
import { getBusinessAccess } from "../utils/access";
import { openItems } from "../utils/kyb";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = { value: "all", label: "All", triggerLabel: "All" };
const DEFAULT_FILTERS = { query: "", range: "all", jurisdiction: "all", workflow: "all", reviewer: "all" };
const REVIEWERS = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
const pill = "w-fit max-w-full";
const shortDate = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

const REVIEW_STATUSES = ["open", "information"];
const withinRange = (iso, range) => range === "all" || Date.now() - new Date(iso).getTime() <= Number(range) * 864e5;
const matches = (query, values) =>
  values.some((value) =>
    String(value ?? "")
      .toLowerCase()
      .includes(query),
  );

/*
  Business verifications (KYB) list, PR-451, PR-452 with the record list rules of PR-198 to PR-202.
  mode "review" is the same list inside Manual Review: only cases waiting for a decision.
*/
export default function BusinessListPage({ mode = "all", basePath = "/verifications/business" }) {
  const kybWorkflows = useStartableWorkflows("kyb");
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const workspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getBusinessAccess(user?.role, user?.id);
  const reviewing = mode === "review";
  const cases = useBusinessCases().filter(
    (item) =>
      (workspace === "all" || item.workspace === workspace) &&
      (access.canSeeAll || item.reviewer === user?.id) &&
      (!reviewing || REVIEW_STATUSES.includes(item.status)),
  );
  const [createOpen, setCreateOpen] = useState(() => params.get("new") === "1");
  const creating = createOpen && access.canCreate && !reviewing;
  // Opening is local state so the dialog appears at once; ?new=1 only opens it when arriving from another page.
  const closeCreate = () => {
    setCreateOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  const [exporting, setExporting] = useState(false);
  const [view, setView] = useState("all");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const set = (key) => (value) => setFilters((state) => ({ ...state, [key]: value }));
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const query = filters.query.trim().toLowerCase();
  const base = cases.filter(
    (item) =>
      (!query || matches(query, [item.id, item.ref, item.business, item.registrationNumber])) &&
      withinRange(item.createdAt, filters.range) &&
      (filters.jurisdiction === "all" || item.jurisdiction === filters.jurisdiction) &&
      (filters.workflow === "all" || item.workflow === filters.workflow) &&
      (filters.reviewer === "all" ||
        (filters.reviewer === "none" ? !item.reviewer : item.reviewer === filters.reviewer)),
  );
  const views = [
    { id: "all", label: "All", icon: List },
    ...Object.entries(KYB_STATUSES)
      .filter(([id]) => !reviewing || REVIEW_STATUSES.includes(id))
      .map(([id, status]) => ({ id, label: status.label })),
  ];
  const rows = view === "all" ? base : base.filter((item) => item.status === view);
  const jurisdictions = [...new Set(cases.map((item) => item.jurisdiction).filter(Boolean))];

  return (
    <>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <Building2 className="size-5 text-muted" aria-hidden="true" />
            {reviewing ? "Business reviews" : "Business verifications"}
            <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(cases.length)}</span>
          </h1>
          {!reviewing && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {access.canAssign && (
                <Link
                  to="/workflows"
                  className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
                >
                  <Settings2 className="size-4" aria-hidden="true" />
                  Add a KYB step to a workflow
                </Link>
              )}
              {access.canExport && (
                <button
                  type="button"
                  onClick={() => setExporting(true)}
                  disabled={!rows.length}
                  className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink disabled:opacity-50"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Export
                </button>
              )}
              {access.canCreate && (
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className={buttonClasses({ size: "sm", className: "h-9 px-4 text-sm" })}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  New business verification
                </button>
              )}
            </div>
          )}
          {reviewing && (
            <p className="ml-auto text-sm text-muted">Cases waiting for a decision or for more information</p>
          )}
        </header>

        <nav
          aria-label="Views"
          className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4"
        >
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-pressed={view === item.id}
              className={cn(
                "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
                view === item.id ? "font-semibold text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {view === item.id && <TabIndicator group="business-views" variant="pill" />}
              {item.icon && <item.icon className="size-4" aria-hidden="true" />}
              {item.label}
              <span className="text-muted tabular-nums">
                {item.id === "all" ? base.length : base.filter((row) => row.status === item.id).length}
              </span>
            </button>
          ))}
        </nav>

        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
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
            aria-label="Jurisdiction"
            size="sm"
            prefix="Jurisdiction"
            startIcon={<Globe className="size-4" />}
            options={[
              { ...ALL, label: "All jurisdictions" },
              ...jurisdictions.map((code) => ({ value: code, label: getCountry(code)?.name ?? code })),
            ]}
            value={filters.jurisdiction}
            onChange={set("jurisdiction")}
            className={pill}
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Workflow"
            size="sm"
            prefix="Workflow"
            startIcon={<Workflow className="size-4" />}
            options={[
              { ...ALL, label: "All workflows" },
              ...kybWorkflows.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={filters.workflow}
            onChange={set("workflow")}
            className={pill}
            menuClassName="w-64"
          />
          {access.canSeeAll && (
            <SelectBase
              aria-label="Assigned reviewer"
              size="sm"
              prefix="Reviewer"
              startIcon={<UserRound className="size-4" />}
              options={[
                { ...ALL, label: "Any reviewer" },
                { value: "none", label: "Unassigned" },
                ...REVIEWERS.map((member) => ({ value: member.id, label: member.name })),
              ]}
              value={filters.reviewer}
              onChange={set("reviewer")}
              className={pill}
              menuClassName="w-56"
            />
          )}
          {changed && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <label className="relative w-full sm:ml-auto sm:w-80">
            <span className="sr-only">Search by case ID, business name or registration number</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => set("query")(event.target.value)}
              placeholder="Business, registration number or case ID"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
            <Building2 className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{cases.length ? "No cases match" : "No business verification cases yet"}</p>
            <p className="text-sm text-muted">
              {cases.length
                ? "Try another search or clear the filters."
                : "Cases appear here when a workflow with a KYB step runs."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[960px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  {[
                    "Business",
                    "Registration number",
                    "Jurisdiction",
                    "Workflow",
                    "Status",
                    "Open items",
                    "Assigned reviewer",
                    "Created",
                  ].map((label, index) => (
                    <Th
                      key={label}
                      scope="col"
                      className={cn(
                        "py-3 font-medium",
                        index === 0 ? "pr-3 pl-5" : index === 7 ? "pr-5 pl-3 text-right" : "px-3",
                        index > 0 && index !== 4 && "hidden md:table-cell",
                      )}
                    >
                      {label}
                    </Th>
                  ))}
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((item) => {
                  const open = item.status === "open" || item.status === "information" ? openItems(item).length : 0;
                  return (
                    <Tr
                      key={item.id}
                      onClick={() => navigate(`${basePath}/${item.id}`)}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <Td className="py-3 pr-3 pl-5">
                        <Link
                          to={`${basePath}/${item.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="block font-semibold text-ink hover:underline md:min-w-40"
                        >
                          {item.business ?? "Not submitted yet"}
                        </Link>
                        <span className="mt-0.5 block font-mono text-xs text-muted">
                          {item.id}
                          {item.ref && ` · ${item.ref}`}
                        </span>
                      </Td>
                      <Td className="hidden max-w-40 px-3 py-3 font-mono text-xs break-all text-ink-soft md:table-cell">
                        {item.registrationNumber ?? <span className="font-sans text-muted">—</span>}
                      </Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {getCountry(item.jurisdiction)?.name ?? <span className="text-muted">—</span>}
                      </Td>
                      <Td className="hidden min-w-40 px-3 py-3 text-ink-soft md:table-cell">
                        {kybWorkflowName(item.workflow)}
                        <span className="block text-xs text-muted">Version {item.workflowVersion}</span>
                      </Td>
                      <Td className="px-3 py-3 whitespace-nowrap">
                        <KybStatusBadge status={item.status} />
                      </Td>
                      <Td
                        className={cn(
                          "hidden px-3 py-3 tabular-nums md:table-cell",
                          open ? "font-semibold text-warning" : "text-muted",
                        )}
                      >
                        {item.status === "waiting" ? "—" : open || "None"}
                      </Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {memberName(item.reviewer) ?? <span className="text-muted">Unassigned</span>}
                      </Td>
                      <Td className="hidden py-3 pr-5 pl-3 text-right whitespace-nowrap text-ink-soft md:table-cell">
                        {shortDate(item.createdAt)}
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
        )}
        <footer className="border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          {formatNumber(rows.length)} shown of {formatNumber(cases.length)} cases
        </footer>
      </section>
      <AnimatePresence>{creating && <NewBusinessModal basePath={basePath} onClose={closeCreate} />}</AnimatePresence>
      <AnimatePresence>
        {exporting && (
          <ExportModal
            title="Export business verification data"
            scope={view === "all" && !changed ? "All cases in this workspace" : "Cases in this view"}
            count={rows.length}
            access={access}
            fieldList={KYB_EXPORT_FIELDS}
            isAllowed={() => access.canSeeDocuments}
            onClose={() => setExporting(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
