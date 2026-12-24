import { useMemo, useState } from "react";
import { Download, Lock, ScrollText, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { IdText } from "../../../components/ui/IdText";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { downloadCsv } from "../../../lib/csv";
import { DEMO_WORKSPACES, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { ResetButton } from "../../billing/components/Toolbar";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { buildAuditEvents } from "../data/auditDemo";
import { AUDIT_RESULTS, AUDIT_RETENTION, AUDIT_TYPES } from "../data/securityConfig";
import { useSecurityAccess } from "../hooks/useSecurityAccess";
import { TablePager } from "../../../components/ui/TablePager";
import { usePagination } from "../../../hooks/usePagination";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const DAY = 24 * 60 * 60 * 1000;
const EMPTY = { range: "7", type: ALL, actor: ALL, workspace: ALL, result: ALL };

// 14.3 Audit logs (PR-397 to PR-402). Read-only: records can't be changed or deleted, and hold no secrets.
export default function AuditLogPage() {
  const { loading, failed, retry } = useListState();
  const { canAudit } = useSecurityAccess();
  const members = useTeamStore((state) => state.members);
  const activity = useTeamStore((state) => state.activity);
  const [now] = useState(() => Date.now());
  const [filters, setFilters] = useState(EMPTY);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const nameOf = useMemo(() => {
    const names = Object.fromEntries(members.map((member) => [member.id, member.name]));
    return (event) => (event.actorKind === "user" ? (names[event.actor] ?? event.actor) : event.actor);
  }, [members]);

  // Team, workspace and branding changes made in this browser appear as administrative actions.
  const events = useMemo(() => {
    const admin = activity.map((item, index) => ({
      id: `AUD-${930000 + activity.length - index}`,
      type: item.area === "team" || item.area === "roles" ? "permission" : "admin",
      actorKind: "user",
      actor: item.actor,
      company: "Acme Bank",
      workspace: null,
      resource: item.text,
      before: null,
      after: null,
      at: item.at,
      requestId: `req_${(0x5a000000 + index * 7919).toString(16)}`,
      result: "Success",
      note: null,
    }));
    return [...admin, ...buildAuditEvents(now)].sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [activity, now]);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return events.filter(
      (event) =>
        now - new Date(event.at).getTime() <= Number(filters.range) * DAY &&
        (filters.type === ALL || event.type === filters.type) &&
        (filters.actor === ALL || event.actor === filters.actor) &&
        (filters.workspace === ALL || event.workspace === filters.workspace) &&
        (filters.result === ALL || event.result === filters.result) &&
        (!term || `${event.id} ${event.resource} ${event.requestId}`.toLowerCase().includes(term)),
    );
  }, [events, filters, query, now]);
  const pager = usePagination(rows, JSON.stringify([filters, query]));
  const { shown } = pager;

  if (!canAudit)
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
        <Lock className="size-6 text-muted" aria-hidden="true" />
        <p className="font-semibold">You can't open the audit log</p>
        <p className="max-w-sm text-sm text-muted">
          It needs the View audit logs permission. Ask an Admin if you need it.
        </p>
      </div>
    );

  const actors = [...new Map(events.map((event) => [event.actor, nameOf(event)])).entries()].sort((a, b) =>
    a[1].localeCompare(b[1]),
  );
  const set = (patch) => {
    setFilters((value) => ({ ...value, ...patch }));
  };
  const changed = JSON.stringify(filters) !== JSON.stringify(EMPTY) || query;
  const csv = [
    ["Event ID", "Time", "Type", "Actor", "Company", "Workspace", "Resource", "Before", "After", "Request", "Result"],
    ...rows.map((event) => [
      event.id,
      event.at,
      AUDIT_TYPES[event.type],
      nameOf(event),
      event.company,
      event.workspace ? workspaceName(event.workspace) : "",
      event.resource,
      event.before ?? "",
      event.after ?? "",
      event.requestId,
      event.result,
    ]),
  ];

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <ScrollText className="size-5 text-muted" aria-hidden="true" />
            Audit log
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          <Button
            size="sm"
            variant="outline"
            disabled={!rows.length}
            onClick={() => downloadCsv("octify-audit-log.csv", csv)}
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </Button>
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Date"
            size="sm"
            prefix="Date"
            options={[
              { value: "1", label: "Last 24 hours" },
              { value: "7", label: "Last 7 days" },
              { value: "30", label: "Last 30 days" },
            ]}
            value={filters.range}
            onChange={(range) => set({ range })}
            className="w-fit"
            menuClassName="w-48"
          />
          <SelectBase
            aria-label="Type"
            size="sm"
            prefix="Type"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(AUDIT_TYPES).map(([value, label]) => ({ value, label })),
            ]}
            value={filters.type}
            onChange={(type) => set({ type })}
            className="w-fit"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Actor"
            size="sm"
            prefix="By"
            searchable
            options={[{ value: ALL, label: "Anyone" }, ...actors.map(([value, label]) => ({ value, label }))]}
            value={filters.actor}
            onChange={(actor) => set({ actor })}
            className="w-fit"
            menuClassName="w-60"
          />
          <SelectBase
            aria-label="Workspace"
            size="sm"
            prefix="Workspace"
            options={[
              { value: ALL, label: "All" },
              ...DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={filters.workspace}
            onChange={(workspace) => set({ workspace })}
            className="w-fit"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Result"
            size="sm"
            prefix="Result"
            options={[
              { value: ALL, label: "All" },
              ...Object.keys(AUDIT_RESULTS).map((value) => ({ value, label: value })),
            ]}
            value={filters.result}
            onChange={(result) => set({ result })}
            className="w-fit"
            menuClassName="w-44"
          />
          {changed && (
            <ResetButton
              onClick={() => {
                setFilters(EMPTY);
                setQuery("");
              }}
            />
          )}
          <label className="relative w-full lg:ml-auto lg:w-64">
            <span className="sr-only">Search audit log</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Event ID, resource or request"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        {loading ? (
          <ListLoading label="Loading audit records" />
        ) : failed ? (
          <ListError what="the audit log" onRetry={retry} />
        ) : shown.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">No records match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[960px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Time
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Event
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    By
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">
                    Workspace
                  </Th>
                  <Th scope="col" className="py-3 pr-5 pl-3 font-medium">
                    Result
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {shown.map((event) => (
                  <Tr
                    key={event.id}
                    onClick={() => setOpen(event)}
                    className="cursor-pointer hover:bg-surface-muted/50"
                  >
                    <Td className="py-3 pr-3 pl-5 align-top text-xs whitespace-nowrap text-muted tabular-nums">
                      {formatDateTime(event.at)}
                    </Td>
                    <Td className="px-3 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => setOpen(event)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-brand-fg"
                      >
                        <span className="block font-medium text-ink">{AUDIT_TYPES[event.type]}</span>
                        <span className="block text-xs text-ink-soft">{event.resource}</span>
                      </button>
                    </Td>
                    <Td className="hidden px-3 py-3 align-top text-ink-soft md:table-cell">
                      {nameOf(event)}
                      {event.actorKind !== "user" && (
                        <span className="block text-xs text-muted">
                          {event.actorKind === "api" ? "API" : "Octify service"}
                        </span>
                      )}
                    </Td>
                    <Td className="hidden px-3 py-3 align-top text-ink-soft lg:table-cell">
                      {event.workspace ? workspaceName(event.workspace) : "Company"}
                    </Td>
                    <Td className="py-3 pr-5 pl-3 align-top">
                      <Badge tone={AUDIT_RESULTS[event.result]}>{event.result}</Badge>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        {!loading && !failed && rows.length > 0 && (
          <TablePager pager={pager} label="Audit log pages" note="newest first" />
        )}
      </section>
      <p className="text-xs text-muted">
        Records can't be changed or deleted, and never contain passwords, keys or tokens. They're kept for{" "}
        {AUDIT_RETENTION}.
      </p>

      <AnimatePresence>
        {open && (
          <Modal
            title={AUDIT_TYPES[open.type]}
            description={open.resource}
            onClose={() => setOpen(null)}
            footer={
              <Button variant="outline" onClick={() => setOpen(null)}>
                Close
              </Button>
            }
          >
            <dl className="grid gap-x-6 gap-y-3.5 text-sm sm:grid-cols-2">
              {[
                ["Event ID", <IdText key="id" value={open.id} />],
                ["Time", formatDateTime(open.at)],
                [
                  "By",
                  `${nameOf(open)}${open.actorKind === "user" ? "" : open.actorKind === "api" ? " (API)" : " (Octify service)"}`,
                ],
                ["Company", open.company],
                ["Workspace", open.workspace ? workspaceName(open.workspace) : "Whole company"],
                ["Resource", open.resource],
                ["Before", open.before ?? "Not recorded"],
                ["After", open.after ?? "Not recorded"],
                ["Request", <IdText key="req" value={open.requestId} />],
                [
                  "Result",
                  <Badge key="result" tone={AUDIT_RESULTS[open.result]}>
                    {open.result}
                  </Badge>,
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="break-words text-ink">{value}</dd>
                </div>
              ))}
              {open.note && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted">Detail</dt>
                  <dd className="text-ink">{open.note}</dd>
                </div>
              )}
            </dl>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
