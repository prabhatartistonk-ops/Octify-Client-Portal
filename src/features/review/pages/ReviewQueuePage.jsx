import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  ClipboardCheck,
  Flag,
  Inbox,
  Layers,
  List,
  RotateCcw,
  Search,
  ShieldAlert,
  UserRound,
  UserRoundCheck,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../components/motion/Animated";
import { SelectBase } from "../../../components/ui/Select";
import { DEMO_TEAM, DEMO_WORKSPACES, memberName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { BulkBar, BulkDialog } from "../../verifications/components/BulkActions";
import { RiskBadge } from "../../verifications/components/StatusBadges";
import { RISK_OPTIONS } from "../../verifications/data/verificationsConfig";
import { useRecords } from "../../verifications/hooks/useRecords";
import { PriorityBadge, ReviewStatusBadge } from "../components/ReviewBadges";
import { ReviewNav } from "../components/ReviewNav";
import { PRIORITIES, PRIORITY_OPTIONS } from "../data/reviewConfig";
import { getReviewAccess } from "../utils/access";
import { reviewInfo, waitingFor } from "../utils/queue";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = { value: "all", label: "All", triggerLabel: "All" };
const withAll = (options, label) => [{ ...ALL, label }, ...options];
const DEFAULT_FILTERS = { query: "", priority: "all", risk: "all", reviewer: "all" };
const REVIEWERS = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
const pill = "w-fit max-w-full";

const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

// Open count and oldest waiting item per reviewer, so managers can balance work (PR-205).
function Workload({ items }) {
  return (
    <section
      aria-label="Reviewer workload"
      className="flex scrollbar-none gap-2 overflow-x-auto border-b border-line px-3 py-3 sm:px-4"
    >
      {REVIEWERS.map((member) => {
        const mine = items.filter((item) => item.record.reviewer === member.id);
        const oldest = mine.reduce(
          (first, item) => (!first || item.submittedAt < first ? item.submittedAt : first),
          null,
        );
        return (
          <div key={member.id} className="flex min-w-48 items-center gap-3 rounded-xl border border-line px-3 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-fg">
              {initials(member.name)}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-medium text-ink">{member.name}</span>
              <span className="block text-xs text-muted">
                {formatNumber(mine.length)} open{oldest ? ` · oldest ${waitingFor(oldest)}` : ""}
              </span>
            </span>
          </div>
        );
      })}
    </section>
  );
}

// 6.1 Manual review queue and 6.2 assignment (PR-204, PR-205).
export default function ReviewQueuePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const topbarWorkspace = useWorkspaceStore((state) => state.workspaceId);
  const access = getReviewAccess(user?.role, user?.id);
  const records = useRecords();
  const [view, setView] = useState(access.canSeeAll ? "unassigned" : "mine");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [workspaceChoice, setWorkspaceChoice] = useState(null);
  const [selected, setSelected] = useState([]);
  const [bulkAction, setBulkAction] = useState(null);

  const workspace = workspaceChoice ?? topbarWorkspace;
  const flagged = records
    .filter((record) => record.status === "review" && (workspace === "all" || record.workspace === workspace))
    .map((record) => ({ record, ...reviewInfo(record) }))
    .filter((item) => access.canSeeAll || item.record.reviewer === user?.id || item.record.escalation?.to === user?.id);

  const views = [
    access.canSeeAll && {
      id: "unassigned",
      label: "Unassigned",
      icon: Inbox,
      match: (item) => item.status === "unassigned",
    },
    {
      id: "mine",
      label: "Assigned to me",
      icon: UserRoundCheck,
      match: (item) => item.record.reviewer === user?.id || item.record.escalation?.to === user?.id,
    },
    { id: "escalated", label: "Escalated", icon: Flag, match: (item) => item.status === "escalated" },
    { id: "all", label: "All open", icon: List, match: () => true },
  ].filter(Boolean);

  const query = filters.query.trim().toLowerCase();
  const base = flagged.filter(
    (item) =>
      (!query ||
        item.record.id.toLowerCase().includes(query) ||
        String(item.record.ref ?? "")
          .toLowerCase()
          .includes(query)) &&
      (filters.priority === "all" || item.priority === filters.priority) &&
      (filters.risk === "all" || item.record.risk === filters.risk) &&
      (filters.reviewer === "all" ||
        (filters.reviewer === "none" ? !item.record.reviewer : item.record.reviewer === filters.reviewer)),
  );
  const current = views.find((item) => item.id === view) ?? views[0];
  // Highest priority first, then whoever has waited longest.
  const rows = base
    .filter(current.match)
    .sort(
      (a, b) =>
        PRIORITIES[a.priority].order - PRIORITIES[b.priority].order ||
        new Date(a.submittedAt) - new Date(b.submittedAt),
    );
  const changed = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) || workspaceChoice !== null;
  const set = (key) => (value) => setFilters((state) => ({ ...state, [key]: value }));
  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setWorkspaceChoice(null);
  };
  const allSelected = rows.length > 0 && rows.every((item) => selected.includes(item.record.id));
  const toggleAll = () => setSelected(allSelected ? [] : rows.map((item) => item.record.id));

  return (
    <>
      <ReviewNav access={access} />
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h1 className="flex items-center gap-2.5 text-lg font-semibold">
            <ClipboardCheck className="size-5 text-muted" aria-hidden="true" />
            Manual review
            <span className="text-sm font-normal text-muted tabular-nums">{formatNumber(flagged.length)}</span>
          </h1>
          <p className="ml-auto flex items-center gap-1.5 text-sm text-muted">
            <ArrowDownWideNarrow className="size-4" aria-hidden="true" />
            Highest priority first, then oldest
          </p>
        </header>

        <nav
          aria-label="Views"
          className="flex scrollbar-none gap-1 overflow-x-auto border-b border-line px-3 py-2 sm:px-4"
        >
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setSelected([]);
              }}
              aria-pressed={current.id === item.id}
              className={cn(
                "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap transition-colors",
                current.id === item.id ? "font-semibold text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {current.id === item.id && <TabIndicator group="review-views" variant="pill" />}
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
              <span className="text-muted tabular-nums">{base.filter(item.match).length}</span>
            </button>
          ))}
        </nav>

        {access.canAssign && <Workload items={flagged} />}

        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Priority"
            size="sm"
            prefix="Priority"
            startIcon={<ArrowDownWideNarrow className="size-4" />}
            options={withAll(PRIORITY_OPTIONS, "All priorities")}
            value={filters.priority}
            onChange={set("priority")}
            className={pill}
            menuClassName="w-48"
          />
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
            onChange={setWorkspaceChoice}
            className={pill}
            menuClassName="w-56"
          />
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
          <label className="relative w-full sm:ml-auto sm:w-72">
            <span className="sr-only">Search by session ID or customer reference</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => set("query")(event.target.value)}
              placeholder="Session ID or reference"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        <AnimatePresence initial={false}>
          {selected.length > 0 && (
            <AnimatedCollapse>
              <BulkBar
                count={selected.length}
                allOnPage={allSelected}
                onToggleAll={toggleAll}
                access={{ canAssign: access.canAssign }}
                onAction={setBulkAction}
                onClear={() => setSelected([])}
              />
            </AnimatedCollapse>
          )}
        </AnimatePresence>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-20 text-center">
            <Inbox className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{changed ? "No records match" : "Nothing waiting here"}</p>
            <p className="text-sm text-muted">
              {changed ? "Try another search or clear the filters." : "Flagged verifications appear here for review."}
            </p>
            {changed && (
              <button
                type="button"
                onClick={reset}
                className="mt-2 text-sm font-semibold text-brand-fg hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[1040px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  {access.canAssign && (
                    <Th scope="col" className="w-12 py-3 pr-2 pl-4">
                      <input
                        type="checkbox"
                        aria-label="Select all"
                        checked={allSelected}
                        onChange={toggleAll}
                        className="size-4 accent-brand"
                      />
                    </Th>
                  )}
                  <Th scope="col" className={cn("py-3 pr-3 font-medium", !access.canAssign && "pl-5")}>
                    Session
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Review reason
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Risk
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Priority
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Submitted
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Assigned reviewer
                  </Th>
                  <Th scope="col" className="hidden py-3 pr-5 pl-3 font-medium md:table-cell">
                    Review status
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((item) => (
                  <Tr
                    key={item.record.id}
                    cardHref={`/review/${item.record.id}`}
                    onClick={() => navigate(`/review/${item.record.id}`)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    {access.canAssign && (
                      <Td className="py-3 pr-2 pl-4" onClick={(event) => event.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.record.id}`}
                          checked={selected.includes(item.record.id)}
                          onChange={(event) =>
                            setSelected((list) =>
                              event.target.checked
                                ? [...list, item.record.id]
                                : list.filter((id) => id !== item.record.id),
                            )
                          }
                          className="size-4 accent-brand"
                        />
                      </Td>
                    )}
                    <Td className={cn("py-3 pr-3", !access.canAssign && "pl-5")}>
                      <Link
                        to={`/review/${item.record.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="block font-mono font-semibold text-ink hover:underline"
                      >
                        {item.record.id}
                      </Link>
                      <span className="mt-0.5 block font-mono text-xs text-muted">
                        {item.record.ref ?? "No reference"}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5 md:hidden">
                        <PriorityBadge priority={item.priority} long />
                        <ReviewStatusBadge status={item.status} />
                        <span className="text-xs text-muted">{item.reasons[0]}</span>
                      </span>
                    </Td>
                    <Td className="hidden max-w-72 px-3 py-3 md:table-cell">
                      <span className="block truncate text-ink">{item.reasons[0]}</span>
                      {item.reasons.length > 1 && (
                        <span className="text-xs text-muted">+{item.reasons.length - 1} more</span>
                      )}
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap md:table-cell">
                      <RiskBadge level={item.record.risk} />
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap md:table-cell">
                      <PriorityBadge priority={item.priority} />
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {waitingFor(item.submittedAt)} ago
                    </Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {memberName(item.record.reviewer) ?? <span className="text-muted">Unassigned</span>}
                      {item.record.escalation && (
                        <span className="block text-xs text-muted">
                          Escalated to {memberName(item.record.escalation.to)}
                        </span>
                      )}
                    </Td>
                    <Td className="hidden py-3 pr-5 pl-3 whitespace-nowrap md:table-cell">
                      <ReviewStatusBadge status={item.status} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}

        <footer className="border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
          {formatNumber(rows.length)} shown of {formatNumber(flagged.length)} waiting for review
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
    </>
  );
}
