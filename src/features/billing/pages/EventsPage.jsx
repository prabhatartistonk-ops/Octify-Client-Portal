import { useMemo, useState } from "react";
import { TablePager } from "../../../components/ui/TablePager";
import { usePagination } from "../../../hooks/usePagination";
import { Link } from "react-router-dom";
import { Download, Flag, ListChecks } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { downloadCsv } from "../../../lib/csv";
import { DEMO_WORKSPACES, workspaceName } from "../../../lib/demoData";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { FixedRules } from "../../workflows/components/builder/parts";
import { SERVICES } from "../../verifications/data/verificationsConfig";
import { ResetButton, SearchBox } from "../components/Toolbar";
import { BILLING_RULES } from "../data/billingConfig";
import { DEMO_EVENTS } from "../data/billingDemo";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const serviceLabel = (key) => (key === "review" ? "Manual review" : (SERVICES[key]?.label ?? key));
const TONES = { Charged: "neutral", "Not charged": "success", "Duplicate ignored": "info" };

/*
  12.5 Billing events (PR-311 to PR-313, PR-321): one event per chargeable activity, with its price list
  version. Duplicates are ignored and unmatched records are flagged.
*/
export default function EventsPage() {
  const [filters, setFilters] = useState({ workspace: ALL, service: ALL, rule: ALL });
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      DEMO_EVENTS.filter(
        (item) =>
          (filters.workspace === ALL || item.workspace === filters.workspace) &&
          (filters.service === ALL || item.service === filters.service) &&
          (filters.rule === ALL || item.rule === filters.rule) &&
          (!query.trim() || `${item.id} ${item.session}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [filters, query],
  );
  const flagged = DEMO_EVENTS.filter((item) => item.flagged);
  const pager = usePagination(rows, JSON.stringify([filters, query]));
  const total = rows.reduce((sum, item) => sum + item.amount, 0);
  const set = (patch) => setFilters((current) => ({ ...current, ...patch }));

  return (
    <div className="flex flex-col gap-5">
      {flagged.length > 0 && (
        <Alert tone="warning" title={`${flagged.length} record flagged in reconciliation`}>
          {flagged[0].flagText} Event <span className="font-mono">{flagged[0].id}</span>.
        </Alert>
      )}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <ListChecks className="size-5 text-muted" aria-hidden="true" />
            Billing events
            <span className="text-sm font-normal text-muted tabular-nums">
              {rows.length} · {formatMoney(total)}
            </span>
          </h2>
          <Button
            size="sm"
            variant="outline"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv("octify-billing-events.csv", [
                [
                  "Billable operation ID",
                  "Time",
                  "Workspace",
                  "Session",
                  "Service",
                  "Billing rule",
                  "Price list",
                  "Amount (USD)",
                  "Status",
                ],
                ...rows.map((item) => [
                  item.id,
                  item.at,
                  workspaceName(item.workspace),
                  item.session,
                  serviceLabel(item.service),
                  BILLING_RULES[item.rule],
                  item.priceVersion,
                  item.amount / 100,
                  item.status,
                ]),
              ])
            }
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </Button>
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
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
            aria-label="Service"
            size="sm"
            prefix="Service"
            options={[
              { value: ALL, label: "All" },
              ...Object.keys(SERVICES)
                .filter((key) => SERVICES[key].price)
                .map((value) => ({ value, label: SERVICES[value].label })),
              { value: "review", label: "Manual review" },
            ]}
            value={filters.service}
            onChange={(service) => set({ service })}
            className="w-fit"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Billing rule"
            size="sm"
            prefix="Rule"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(BILLING_RULES).map(([value, label]) => ({ value, label })),
            ]}
            value={filters.rule}
            onChange={(rule) => set({ rule })}
            className="w-fit"
            menuClassName="w-80"
          />
          {(Object.values(filters).some((value) => value !== ALL) || query) && (
            <ResetButton
              onClick={() => {
                setFilters({ workspace: ALL, service: ALL, rule: ALL });
                setQuery("");
              }}
            />
          )}
          <SearchBox
            label="Search billing events"
            value={query}
            onChange={setQuery}
            placeholder="Operation or session ID"
          />
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">No billing events match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[940px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Service
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Session
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">
                    Billing rule
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Billed
                  </Th>
                  <Th scope="col" className="px-3 py-3 text-right font-medium">
                    Amount
                  </Th>
                  <Th scope="col" className="py-3 pr-5 pl-3 font-medium">
                    Status
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {pager.shown.map((item) => (
                  <Tr key={item.id} className={item.flagged ? "bg-warning-soft/40" : undefined}>
                    <Td className="py-3 pr-3 pl-5">
                      <span className="flex items-center gap-1.5 font-medium text-ink">
                        {serviceLabel(item.service)}
                        {item.flagged && (
                          <Flag className="size-3.5 text-warning" aria-label="Flagged in reconciliation" />
                        )}
                      </span>
                      <span className="block font-mono text-xs text-muted">
                        {item.id} · {item.priceVersion}
                      </span>
                    </Td>
                    <Td className="hidden px-3 py-3 md:table-cell">
                      <Link
                        to={`/verifications/users/${item.session}`}
                        className="font-mono text-[13px] text-brand-fg hover:underline"
                      >
                        {item.session}
                      </Link>
                      <span className="block text-xs text-muted">{workspaceName(item.workspace)}</span>
                    </Td>
                    <Td className="hidden px-3 py-3 text-ink-soft lg:table-cell">{BILLING_RULES[item.rule]}</Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {formatDateTime(item.at)}
                    </Td>
                    <Td className="px-3 py-3 text-right font-medium text-ink tabular-nums">
                      {formatMoney(item.amount)}
                    </Td>
                    <Td className="py-3 pr-5 pl-3 whitespace-nowrap">
                      <Badge tone={TONES[item.status]}>{item.status}</Badge>
                      {item.duplicateOf && (
                        <span className="mt-0.5 block font-mono text-[11px] text-muted">
                          same as {item.duplicateOf}
                        </span>
                      )}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        {rows.length > 0 && <TablePager pager={pager} label="Billing event pages" note="newest first" />}
      </section>
      <FixedRules
        title="How billing works"
        items={[
          "Each event keeps the price list in force when it was billed, even if prices change later",
          "Repeated requests, background retries and duplicate provider messages are never charged twice",
          "Customer retries within the limit and cancelled sessions are free",
          "Records that don't match a wallet movement are flagged and checked by Octify finance",
        ]}
      />
    </div>
  );
}
