import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Globe, List, RotateCcw, Search, Settings2, UserRound, Workflow } from "lucide-react";
import { SelectBase } from "../../../components/ui/Select";
import { getCountry } from "../../../lib/countries";
import { DEMO_TEAM, memberName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { KybStatusBadge } from "../components/ReviewBadges";
import { ReviewNav } from "../components/ReviewNav";
import { KYB_STATUSES } from "../data/reviewConfig";
import { KYB_WORKFLOWS, kybWorkflowName } from "../data/kybDemo";
import { useKybCases } from "../stores/useKybStore";
import { getReviewAccess } from "../utils/access";
import { openItems } from "../utils/kyb";

const ALL = { value: "all", label: "All", triggerLabel: "All" };
const DEFAULT_FILTERS = { query: "", jurisdiction: "all", workflow: "all", reviewer: "all" };
const REVIEWERS = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
const pill = "w-fit max-w-full";
const shortDate = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

// 6.8 Business verification (KYB) cases (PR-451, PR-452).
export default function KybListPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const workspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getReviewAccess(user?.role, user?.id);
  const cases = useKybCases().filter(
    (item) => (workspace === "all" || item.workspace === workspace) && (access.canSeeAll || item.reviewer === user?.id),
  );
  const [view, setView] = useState("all");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const set = (key) => (value) => setFilters((state) => ({ ...state, [key]: value }));
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const query = filters.query.trim().toLowerCase();
  const base = cases.filter(
    (item) =>
      (!query ||
        [item.id, item.business, item.registrationNumber].some((value) => value.toLowerCase().includes(query))) &&
      (filters.jurisdiction === "all" || item.jurisdiction === filters.jurisdiction) &&
      (filters.workflow === "all" || item.workflow === filters.workflow) &&
      (filters.reviewer === "all" ||
        (filters.reviewer === "none" ? !item.reviewer : item.reviewer === filters.reviewer)),
  );
  const views = [
    { id: "all", label: "All", icon: List },
    ...Object.entries(KYB_STATUSES).map(([id, status]) => ({ id, label: status.label })),
  ];
  const rows = view === "all" ? base : base.filter((item) => item.status === view);
  const jurisdictions = [...new Set(cases.map((item) => item.jurisdiction))];

  return (
    <>
      <ReviewNav access={access} />
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <Building2 className="size-5 text-muted" aria-hidden="true" />
            Business verification
            <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(cases.length)}</span>
          </h1>
          {access.canAssign && (
            <Link
              to="/workflows"
              className="ml-auto inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
            >
              <Settings2 className="size-4" aria-hidden="true" />
              Add a KYB step to a workflow
            </Link>
          )}
        </header>

        <nav aria-label="Views" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-pressed={view === item.id}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
                view === item.id ? "bg-surface-muted font-semibold text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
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
              ...KYB_WORKFLOWS.map((item) => ({ value: item.id, label: item.name })),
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
            <table className="w-full text-left text-sm md:min-w-[960px]">
              <thead className="text-xs whitespace-nowrap text-muted">
                <tr className="border-b border-line">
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
                    <th
                      key={label}
                      scope="col"
                      className={cn(
                        "py-3 font-medium",
                        index === 0 ? "pr-3 pl-5" : index === 7 ? "pr-5 pl-3 text-right" : "px-3",
                        index > 0 && index !== 4 && "hidden md:table-cell",
                      )}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((item) => {
                  const open = item.status === "open" || item.status === "information" ? openItems(item).length : 0;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => navigate(`/review/kyb/${item.id}`)}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="py-3 pr-3 pl-5">
                        <Link
                          to={`/review/kyb/${item.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="block font-semibold text-ink hover:underline md:min-w-40"
                        >
                          {item.business}
                        </Link>
                        <span className="mt-0.5 block font-mono text-xs text-muted">{item.id}</span>
                      </td>
                      <td className="hidden max-w-40 px-3 py-3 font-mono text-xs break-all text-ink-soft md:table-cell">
                        {item.registrationNumber}
                      </td>
                      <td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {getCountry(item.jurisdiction)?.name}
                      </td>
                      <td className="hidden min-w-40 px-3 py-3 text-ink-soft md:table-cell">
                        {kybWorkflowName(item.workflow)}
                        <span className="block text-xs text-muted">Version {item.workflowVersion}</span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <KybStatusBadge status={item.status} />
                      </td>
                      <td
                        className={cn(
                          "hidden px-3 py-3 tabular-nums md:table-cell",
                          open ? "font-semibold text-warning" : "text-muted",
                        )}
                      >
                        {open || "None"}
                      </td>
                      <td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {memberName(item.reviewer) ?? <span className="text-muted">Unassigned</span>}
                      </td>
                      <td className="hidden py-3 pr-5 pl-3 text-right whitespace-nowrap text-ink-soft md:table-cell">
                        {shortDate(item.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <footer className="border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          {formatNumber(rows.length)} shown of {formatNumber(cases.length)} cases
        </footer>
      </section>
    </>
  );
}
