import { useMemo, useState } from "react";
import { Ban, CircleCheck, Clock, PencilLine, Plus, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDate } from "../../../lib/formatters";
import { EntryModal } from "../components/EntryModal";
import { LIST_TYPES } from "../data/fraudConfig";
import { useFraudStore } from "../stores/useFraudStore";
import { entryStatus } from "../utils/fraud";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const COPY = {
  block: {
    title: "Blocklist",
    icon: Ban,
    empty: "Add document numbers, phones, emails, devices, IPs or customer references you don't want to accept.",
    notice:
      "A session that uses an active entry gets a blocklist flag with the entry's reason. Fraud rule FR-101 decides what happens next.",
  },
  allow: {
    title: "Allowlist",
    icon: ShieldCheck,
    empty: "Add details your fraud rules shouldn't flag, such as a shared office network or a test account.",
    notice:
      "Allowlisted details skip your own fraud rules only. Mandatory security, privacy and legal checks always run.",
  },
};

/*
  9.2 Blocklist and 9.3 Allowlist (PR-179, PR-180): entries with type, value, reason, creation, creator, expiry
  and status. Entries are edited or expired, never deleted, and every change is logged.
*/
export default function ListPage({ list, canEdit }) {
  const items = useFraudStore((state) => state.lists[list]);
  const expireEntry = useFraudStore((state) => state.expireEntry);
  const [filters, setFilters] = useState({ type: ALL, status: "Active" });
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);
  const copy = COPY[list];
  const Icon = copy.icon;

  const counts = useMemo(() => {
    const result = { Active: 0, Expired: 0 };
    items.forEach((item) => {
      result[entryStatus(item)] += 1;
    });
    return result;
  }, [items]);
  const rows = useMemo(
    () =>
      items
        .filter(
          (item) =>
            (filters.type === ALL || item.type === filters.type) &&
            (filters.status === ALL || entryStatus(item) === filters.status) &&
            (!query.trim() || `${item.value} ${item.reason}`.toLowerCase().includes(query.trim().toLowerCase())),
        )
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [items, filters, query],
  );
  const filtered = filters.type !== ALL || filters.status !== "Active" || query;

  return (
    <div className="flex flex-col gap-5">
      <Alert tone={list === "block" ? "info" : "warning"}>{copy.notice}</Alert>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <Icon className="size-5 text-muted" aria-hidden="true" />
            {copy.title}
            <span className="text-sm font-normal text-muted tabular-nums">
              {counts.Active} active · {counts.Expired} expired
            </span>
          </h2>
          {canEdit && (
            <Button size="sm" onClick={() => setDialog({ type: "entry" })}>
              <Plus className="size-4" aria-hidden="true" />
              Add entry
            </Button>
          )}
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Type"
            size="sm"
            prefix="Type"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(LIST_TYPES).map(([value, info]) => ({ value, label: info.label })),
            ]}
            value={filters.type}
            onChange={(type) => setFilters((current) => ({ ...current, type }))}
            className="w-fit"
            menuClassName="w-52"
          />
          <SelectBase
            aria-label="Status"
            size="sm"
            prefix="Status"
            options={[
              { value: "Active", label: "Active" },
              { value: "Expired", label: "Expired" },
              { value: ALL, label: "All" },
            ]}
            value={filters.status}
            onChange={(status) => setFilters((current) => ({ ...current, status }))}
            className="w-fit"
            menuClassName="w-40"
          />
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setFilters({ type: ALL, status: "Active" });
                setQuery("");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <label className="relative w-full sm:ml-auto sm:w-64">
            <span className="sr-only">Search {copy.title.toLowerCase()}</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Value or reason"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Icon className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">
              {items.length ? "No entries match" : `The ${copy.title.toLowerCase()} is empty`}
            </p>
            <p className="max-w-sm text-sm text-muted">{items.length ? "Try other filters." : copy.empty}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[880px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Value
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Reason
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Added
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Expires
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </Th>
                  {canEdit && (
                    <Th scope="col" className="py-3 pr-5 pl-3">
                      <span className="sr-only">Actions</span>
                    </Th>
                  )}
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((item) => {
                  const status = entryStatus(item);
                  return (
                    <Tr key={item.id} className={status === "Expired" ? "text-muted" : undefined}>
                      <Td className="py-3 pr-3 pl-5">
                        <span className="block text-xs text-muted">{LIST_TYPES[item.type].label}</span>
                        <span className="font-mono text-[13px] break-all text-ink">{item.value}</span>
                        <span className="mt-0.5 block text-xs text-muted md:hidden">{item.reason}</span>
                      </Td>
                      <Td className="hidden max-w-72 px-3 py-3 text-ink-soft md:table-cell">{item.reason}</Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap md:table-cell">
                        <span className="text-ink-soft">{formatDate(item.createdAt)}</span>
                        <span className="block text-xs text-muted">{memberName(item.createdBy) ?? "Your team"}</span>
                      </Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {item.expiredAt
                          ? `Expired ${formatDate(item.expiredAt)}`
                          : item.expiresAt
                            ? formatDate(item.expiresAt)
                            : "Never"}
                      </Td>
                      <Td className="px-3 py-3">
                        <Badge tone={status === "Active" ? (list === "block" ? "danger" : "success") : "neutral"} dot>
                          {status}
                        </Badge>
                      </Td>
                      {canEdit && (
                        <Td className="py-3 pr-5 pl-3 text-right">
                          {status === "Active" && (
                            <ActionMenu
                              label={`Actions for ${item.value}`}
                              items={[
                                {
                                  label: "Edit",
                                  icon: PencilLine,
                                  onSelect: () => setDialog({ type: "entry", entry: item }),
                                },
                                {
                                  label: "Expire now",
                                  icon: Clock,
                                  danger: true,
                                  onSelect: () => setDialog({ type: "expire", entry: item }),
                                },
                              ]}
                            />
                          )}
                        </Td>
                      )}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
        )}
      </section>
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <CircleCheck className="size-3.5" aria-hidden="true" />
        Every addition, change and expiry is recorded on the Activity page.
      </p>

      <AnimatePresence>
        {dialog?.type === "entry" && <EntryModal list={list} entry={dialog.entry} onClose={() => setDialog(null)} />}
        {dialog?.type === "expire" && (
          <Modal
            title="Expire this entry?"
            description={`${LIST_TYPES[dialog.entry.type].label}: ${dialog.entry.value}`}
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    expireEntry(list, dialog.entry.id);
                    setDialog(null);
                  }}
                >
                  Expire now
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              {list === "block"
                ? "New sessions with this detail won't be flagged any more."
                : "Your fraud rules will check this detail again from now on."}{" "}
              The entry stays on the list as expired.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
