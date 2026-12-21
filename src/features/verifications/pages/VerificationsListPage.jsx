import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CircleCheck,
  CircleDot,
  Clock,
  Download,
  FileScan,
  FileText,
  Globe,
  History,
  Layers,
  Link2,
  List,
  ListChecks,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { AnimatedCollapse } from "../../../components/motion/Animated";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { SelectBase } from "../../../components/ui/Select";
import { COUNTRY_OPTIONS } from "../../../lib/countries";
import { DEMO_TEAM, DEMO_WORKFLOWS, DEMO_WORKSPACES, memberName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { fade, panelRight } from "../../../lib/motion";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { Avatar } from "../components/Avatar";
import { BulkBar, BulkDialog } from "../components/BulkActions";
import { ExportModal } from "../components/ExportModal";
import { NewSessionModal } from "../components/NewSessionModal";
import { QuickView } from "../components/QuickView";
import { RiskBadge, SessionStatusBadge } from "../components/StatusBadges";
import {
  DATE_RANGE_OPTIONS,
  DOCUMENT_OPTIONS,
  DOCUMENT_TYPES,
  RISK_OPTIONS,
  SESSION_STATUSES,
  STATUS_FILTER_OPTIONS,
} from "../data/verificationsConfig";
import { useRecords } from "../hooks/useRecords";
import { getVerificationAccess } from "../utils/access";
import { filterRecords } from "../utils/records";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";

const VIEWS = [
  { id: "review", label: "Needs review", icon: ListChecks, statuses: ["review"] },
  { id: "all", label: "All", icon: List },
  {
    id: "progress",
    label: "In progress",
    icon: Clock,
    statuses: ["pending", "inProgress", "processing", "resubmission"],
  },
  { id: "approved", label: "Approved", icon: CircleCheck, statuses: ["approved"] },
  { id: "rejected", label: "Rejected", icon: X, statuses: ["rejected"] },
  { id: "closed", label: "Abandoned and expired", icon: History, statuses: ["abandoned", "expired", "cancelled"] },
];

const ALL = { value: "all", label: "All", triggerLabel: "All" };
const withAll = (options, label) => [{ ...ALL, label }, ...options];
const DEFAULT_FILTERS = {
  query: "",
  range: "all",
  status: "all",
  risk: "all",
  country: "all",
  documentType: "all",
  workflow: "all",
  reviewer: "all",
};
const PAGE_SIZES = [25, 50, 100];
const pill = "w-fit max-w-full";

const shortDate = (iso) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

function Assignee({ id }) {
  const name = memberName(id);
  return (
    <span className="flex max-w-36 items-center gap-2 text-ink-soft">
      <span
        className={cn(
          "grid size-6 place-items-center rounded-full text-[10px] font-semibold",
          name ? "bg-brand-soft text-brand-fg" : "border border-dashed border-line-strong",
        )}
        aria-hidden="true"
      >
        {name
          ? name
              .split(" ")
              .map((part) => part[0])
              .join("")
          : ""}
      </span>
      <span className="truncate">{name ?? "Unassigned"}</span>
    </span>
  );
}

// 5.1 Verifications list (PR-198, PR-199): status views, filters, search and a read-only quick view.
export default function VerificationsListPage() {
  const role = useAuthStore((state) => state.user?.role);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getVerificationAccess(role);
  const records = useRecords();
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(() => params.get("new") === "1");
  const creating = createOpen && access.canCreate;
  const reverifyFrom = records.find((record) => record.id === params.get("reverify"));
  // Opening is local state so the dialog appears at once; ?new=1 only opens it when arriving from another page.
  const closeCreate = () => {
    setCreateOpen(false);
    if (params.has("new")) setParams({}, { replace: true });
  };

  const [view, setView] = useState("all");
  // The Dashboard status strip links here with ?status=, so the list opens already filtered.
  const [filters, setFilters] = useState(() => {
    const status = params.get("status");
    return { ...DEFAULT_FILTERS, status: SESSION_STATUSES[status] ? status : "all" };
  });
  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [moreFilters, setMoreFilters] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [newestFirst, setNewestFirst] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [panelId, setPanelId] = useState(null);
  const [selected, setSelected] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [bulkAction, setBulkAction] = useState(null);

  const workspace = workspaceChoice ?? topbarWorkspace;
  const base = filterRecords(records, { ...filters, workspace }, access);
  const counts = Object.fromEntries(
    VIEWS.map((item) => [
      item.id,
      item.statuses ? base.filter((record) => item.statuses.includes(record.status)).length : base.length,
    ]),
  );
  const current = VIEWS.find((item) => item.id === view);
  const rows = (current.statuses ? base.filter((record) => current.statuses.includes(record.status)) : base).sort(
    (a, b) => (newestFirst ? -1 : 1) * (new Date(a.createdAt) - new Date(b.createdAt)),
  );
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageNo = Math.min(page, pages);
  const shown = rows.slice((pageNo - 1) * pageSize, pageNo * pageSize);
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) || workspaceChoice !== null;
  const panelIndex = rows.findIndex((record) => record.id === panelId);
  const panelRecord = rows[panelIndex];
  const extraActive =
    ["risk", "documentType", "reviewer"].some((key) => filters[key] !== "all") || workspaceChoice !== null;

  const set = (key) => (value) => {
    setFilters((state) => ({ ...state, [key]: value }));
    setPage(1);
  };
  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setWorkspaceChoice(null);
    setPage(1);
  };
  const openPanel = (id) => {
    setActiveId(id);
    setPanelId(id);
  };

  const allOnPage = shown.length > 0 && shown.every((record) => selected.includes(record.id));
  const toggleAll = () =>
    setSelected((current) =>
      allOnPage
        ? current.filter((id) => !shown.some((record) => record.id === id))
        : [...new Set([...current, ...shown.map((record) => record.id)])],
    );

  return (
    <>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <FileScan className="size-5 text-muted" aria-hidden="true" />
            User verifications
            <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(base.length)}</span>
          </h1>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Link
              to="/verifications/users/links"
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
            >
              <Link2 className="size-4" aria-hidden="true" />
              Links
            </Link>
            {access.canExport && (
              <button
                type="button"
                onClick={() => setExporting(true)}
                disabled={!rows.length}
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink disabled:opacity-50"
              >
                <Download className="size-4" aria-hidden="true" />
                Export{selected.length ? ` (${selected.length})` : ""}
              </button>
            )}
            {access.canCreate && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className={buttonClasses({ size: "sm", className: "h-9 px-4 text-sm" })}
              >
                <Plus className="size-4" aria-hidden="true" />
                New verification
              </button>
            )}
          </div>
        </header>

        <nav
          aria-label="Views"
          className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4"
        >
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setPage(1);
              }}
              aria-pressed={view === item.id}
              className={cn(
                "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
                view === item.id ? "font-semibold text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {view === item.id && <TabIndicator group="user-views" variant="pill" />}
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
              <span className={cn("tabular-nums", counts[item.id] ? "text-muted" : "text-muted/60")}>
                {counts[item.id]}
              </span>
              {item.id === "review" && counts.review > 0 && (
                <span className="absolute top-1.5 left-2 size-1.5 rounded-full bg-warning" aria-hidden="true" />
              )}
            </button>
          ))}
        </nav>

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
                onClick={reset}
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
                className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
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
                onChange={(value) => {
                  setWorkspaceChoice(value);
                  setPage(1);
                }}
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
                  ...DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role)).map(
                    (member) => ({ value: member.id, label: member.name }),
                  ),
                ]}
                value={filters.reviewer}
                onChange={set("reviewer")}
                className={pill}
                menuClassName="w-56"
              />
            </div>
          )}
        </div>

        <AnimatePresence initial={false}>
          {selected.length > 0 && (
            <AnimatedCollapse>
              <BulkBar
                count={selected.length}
                allOnPage={allOnPage}
                onToggleAll={toggleAll}
                access={access}
                onAction={(action) => (action === "export" ? setExporting(true) : setBulkAction(action))}
                onClear={() => setSelected([])}
              />
            </AnimatedCollapse>
          )}
        </AnimatePresence>

        <div className="flex min-h-[28rem] items-stretch lg:h-[max(28rem,calc(100dvh-25rem))]">
          <div
            className={cn(
              "min-w-0 flex-1 lg:overflow-y-auto",
              panelRecord && "lg:max-w-[46%] lg:border-r lg:border-line",
            )}
          >
            {rows.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
                <Search className="size-6 text-muted" aria-hidden="true" />
                <p className="font-semibold">{view === "review" && !changed ? "Done for now" : "No sessions match"}</p>
                <p className="text-sm text-muted">
                  {view === "review" && !changed
                    ? "Nothing is waiting for a review decision."
                    : "Try another search or clear the filters."}
                </p>
                <div className="mt-2 flex gap-4 text-sm">
                  {changed && (
                    <button type="button" onClick={reset} className="font-semibold text-brand-fg hover:underline">
                      Clear filters
                    </button>
                  )}
                  {view !== "all" && (
                    <button
                      type="button"
                      onClick={() => setView("all")}
                      className="font-semibold text-brand-fg hover:underline"
                    >
                      All verifications
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className={cn("w-full text-left text-sm", !panelRecord && "md:min-w-[960px]")}>
                  <thead className="text-xs whitespace-nowrap text-muted">
                    <tr className="border-b border-line">
                      <th scope="col" className="w-12 py-3 pr-2 pl-4">
                        <input
                          type="checkbox"
                          aria-label="Select all on this page"
                          checked={allOnPage}
                          onChange={toggleAll}
                          className="size-4 accent-brand"
                        />
                      </th>
                      <th scope="col" className="py-3 pr-3 font-medium">
                        Person
                      </th>
                      {panelRecord ? (
                        <th scope="col" className="py-3 pr-4 font-medium">
                          Status
                        </th>
                      ) : (
                        <>
                          <th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                            Status
                          </th>
                          <th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                            Risk
                          </th>
                          <th scope="col" className="hidden md:table-cell px-3 py-3 font-medium">
                            Workflow
                          </th>
                          <th scope="col" className="hidden md:table-cell px-3 py-3 text-right font-medium">
                            <button
                              type="button"
                              onClick={() => setNewestFirst((value) => !value)}
                              className="inline-flex items-center gap-1 hover:text-ink"
                            >
                              Created
                              {newestFirst ? (
                                <ArrowDown className="size-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowUp className="size-3.5" aria-hidden="true" />
                              )}
                              <span className="sr-only">{newestFirst ? "newest first" : "oldest first"}</span>
                            </button>
                          </th>
                          <th scope="col" className="hidden md:table-cell px-3 py-3 text-right font-medium">
                            Completed
                          </th>
                          <th scope="col" className="hidden py-3 pr-5 pl-3 font-medium md:table-cell">
                            Assigned reviewer
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {shown.map((record) => {
                      const isActive = record.id === (panelId ?? activeId);
                      return (
                        <tr
                          key={record.id}
                          onClick={() => openPanel(record.id)}
                          aria-selected={isActive}
                          className={cn(
                            "cursor-pointer transition-colors hover:bg-surface-muted/50",
                            isActive && "bg-surface-muted/70",
                          )}
                        >
                          <td className="py-3 pr-2 pl-4" onClick={(event) => event.stopPropagation()}>
                            <input
                              type="checkbox"
                              aria-label={`Select ${record.id}`}
                              checked={selected.includes(record.id)}
                              onChange={(event) =>
                                setSelected((current) =>
                                  event.target.checked
                                    ? [...current, record.id]
                                    : current.filter((id) => id !== record.id),
                                )
                              }
                              className="size-4 accent-brand"
                            />
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <Avatar
                                name={access.canSeeCustomer ? record.customerName : null}
                                country={record.country}
                              />
                              <div className="min-w-0 leading-tight">
                                <p className="flex max-w-52 items-center gap-2">
                                  <Link
                                    to={`/verifications/users/${record.id}`}
                                    onClick={(event) => event.stopPropagation()}
                                    className="truncate font-semibold text-ink hover:underline"
                                  >
                                    {!access.canSeeCustomer
                                      ? "Name hidden"
                                      : record.customerName !== "—"
                                        ? record.customerName
                                        : "No name yet"}
                                  </Link>
                                  {record.environment === "sandbox" && (
                                    <span className="shrink-0 rounded-md bg-sandbox-soft px-1.5 py-0.5 text-[11px] font-medium text-sandbox">
                                      Sandbox
                                    </span>
                                  )}
                                </p>
                                <p className="mt-1 max-w-52 truncate text-xs text-muted">
                                  <span className="font-mono">{record.id}</span>
                                  {record.ref && <span className="font-mono"> · {record.ref}</span>} ·{" "}
                                  {DOCUMENT_TYPES[record.documentType]?.label}
                                </p>
                                {!panelRecord && (
                                  <p className="mt-1.5 md:hidden">
                                    <SessionStatusBadge status={record.status} />
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          {panelRecord ? (
                            <td className="py-3 pr-4 whitespace-nowrap">
                              <SessionStatusBadge status={record.status} />
                            </td>
                          ) : (
                            <>
                              <td className="hidden md:table-cell px-3 py-3 whitespace-nowrap">
                                <SessionStatusBadge status={record.status} />
                              </td>
                              <td className="hidden md:table-cell px-3 py-3 whitespace-nowrap">
                                <RiskBadge level={record.risk} />
                              </td>
                              <td className="hidden min-w-32 px-3 py-3 text-ink-soft md:table-cell">
                                {workflowName(record.workflow)}
                              </td>
                              <td className="hidden md:table-cell px-3 py-3 text-right whitespace-nowrap text-ink-soft">
                                {shortDate(record.createdAt)}
                              </td>
                              <td className="hidden md:table-cell px-3 py-3 text-right whitespace-nowrap text-ink-soft">
                                {record.completedAt ? (
                                  shortDate(record.completedAt)
                                ) : (
                                  <span className="text-muted">—</span>
                                )}
                              </td>
                              <td className="hidden py-3 pr-5 pl-3 whitespace-nowrap md:table-cell">
                                <Assignee id={record.reviewer} />
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {panelRecord && (
            /* Enter only: on large screens the panel shares the row with the table, so it leaves at once. */
            <m.div
              {...fade}
              exit={undefined}
              className="fixed inset-0 z-40 flex bg-overlay lg:static lg:z-auto lg:min-h-0 lg:flex-1 lg:bg-transparent"
            >
              <m.div {...panelRight} exit={undefined} className="ml-auto h-full w-full max-w-xl lg:max-w-none">
                <QuickView
                  key={panelRecord.id}
                  record={panelRecord}
                  index={panelIndex}
                  total={rows.length}
                  access={access}
                  onMove={(step) => {
                    const next = rows[panelIndex + step];
                    if (next) openPanel(next.id);
                  }}
                  onClose={() => setPanelId(null)}
                />
              </m.div>
            </m.div>
          )}
        </div>

        <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          <div className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1">
            <span className="px-2 text-xs">Rows</span>
            {PAGE_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setPageSize(size);
                  setPage(1);
                }}
                aria-pressed={pageSize === size}
                className={cn(
                  "h-7 rounded-full px-2.5 text-xs tabular-nums",
                  pageSize === size ? "bg-surface font-semibold text-ink" : "hover:text-ink",
                )}
              >
                {size}
              </button>
            ))}
          </div>
          <span>
            {formatNumber(shown.length)} shown of {formatNumber(rows.length)} · sorted by created,{" "}
            {newestFirst ? "newest" : "oldest"} first
          </span>
          {pages > 1 && (
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(pageNo - 1)}
                disabled={pageNo === 1}
                className="rounded-full px-2 py-1 hover:text-ink disabled:opacity-40"
              >
                Previous
              </button>
              <span className="tabular-nums">
                {pageNo}/{pages}
              </span>
              <button
                type="button"
                onClick={() => setPage(pageNo + 1)}
                disabled={pageNo === pages}
                className="rounded-full px-2 py-1 hover:text-ink disabled:opacity-40"
              >
                Next
              </button>
            </span>
          )}
        </footer>
      </section>

      <AnimatePresence>
        {bulkAction && (
          <BulkDialog
            action={bulkAction}
            records={records.filter((record) => selected.includes(record.id))}
            onClose={() => setBulkAction(null)}
            onDone={() => {
              setBulkAction(null);
              setSelected([]);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{creating && <NewSessionModal previous={reverifyFrom} onClose={closeCreate} />}</AnimatePresence>
      <AnimatePresence>
        {exporting && (
          <ExportModal
            scope={
              selected.length
                ? "Selected sessions"
                : changed || view !== "all"
                  ? "Sessions in this view"
                  : "All sessions in this view"
            }
            count={selected.length || rows.length}
            access={access}
            onClose={() => setExporting(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
