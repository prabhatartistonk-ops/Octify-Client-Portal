import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { SelectBase } from "../../../components/ui/Select";
import { formatDateTime } from "../../../lib/formatters";
import { DELIVERY_STATUSES, RETRY_POLICY, WEBHOOK_EVENTS } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { DeliveryBadge, HttpStatus } from "./DevParts";
import { DeliveryModal } from "./WebhookModals";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const eventLabel = (id) => WEBHOOK_EVENTS.find((event) => event.id === id)?.label ?? id;

// 10.6 Delivery log (PR-237, PR-238). Failed events can be replayed and keep their event ID.
export function DeliveriesList({ endpointId }) {
  const { environment, canManage } = useDevContext();
  const deliveries = useDevStore((state) => state.deliveries);
  const endpoints = useDevStore((state) => state.endpoints);
  const replayDelivery = useDevStore((state) => state.replayDelivery);
  const [filters, setFilters] = useState({ status: ALL, event: ALL, endpoint: endpointId ?? ALL });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const rows = useMemo(
    () =>
      deliveries.filter(
        (item) =>
          (endpointId ? item.endpoint === endpointId : item.environment === environment) &&
          (filters.status === ALL || item.status === filters.status) &&
          (filters.event === ALL || item.event === filters.event) &&
          (filters.endpoint === ALL || item.endpoint === filters.endpoint) &&
          (!query.trim() || `${item.eventId} ${item.resource}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [deliveries, environment, endpointId, filters, query],
  );
  const filtered =
    filters.status !== ALL || filters.event !== ALL || (!endpointId && filters.endpoint !== ALL) || query;
  const endpointOf = (id) => endpoints.find((item) => item.id === id);

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
        <SelectBase
          aria-label="Status"
          size="sm"
          prefix="Status"
          options={[
            { value: ALL, label: "All" },
            ...Object.keys(DELIVERY_STATUSES).map((value) => ({ value, label: value })),
          ]}
          value={filters.status}
          onChange={(status) => setFilters((current) => ({ ...current, status }))}
          className="w-fit"
          menuClassName="w-40"
        />
        <SelectBase
          aria-label="Event"
          size="sm"
          prefix="Event"
          options={[
            { value: ALL, label: "All" },
            ...WEBHOOK_EVENTS.map((event) => ({ value: event.id, label: event.label })),
          ]}
          value={filters.event}
          onChange={(event) => setFilters((current) => ({ ...current, event }))}
          className="w-fit"
          menuClassName="w-64"
        />
        {!endpointId && (
          <SelectBase
            aria-label="Endpoint"
            size="sm"
            prefix="Endpoint"
            options={[
              { value: ALL, label: "All" },
              ...endpoints
                .filter((item) => item.environment === environment)
                .map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={filters.endpoint}
            onChange={(endpoint) => setFilters((current) => ({ ...current, endpoint }))}
            className="w-fit"
            menuClassName="w-60"
          />
        )}
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setFilters({ status: ALL, event: ALL, endpoint: endpointId ?? ALL });
              setQuery("");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
        <label className="relative w-full sm:ml-auto sm:w-60">
          <span className="sr-only">Search deliveries</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Event ID or session ID"
            className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
          />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="px-6 py-16 text-center text-sm text-muted">
          {filtered ? "No deliveries match these filters." : "No deliveries yet."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full text-left text-sm md:min-w-[960px]">
            <THead className="text-xs whitespace-nowrap text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                  Event
                </Th>
                {!endpointId && (
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Endpoint
                  </Th>
                )}
                <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                  Sent
                </Th>
                <Th scope="col" className="px-3 py-3 font-medium">
                  Response
                </Th>
                <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                  Attempts
                </Th>
                <Th scope="col" className="px-3 py-3 font-medium">
                  Status
                </Th>
                <Th scope="col" className="hidden py-3 pr-5 pl-3 font-medium lg:table-cell">
                  Next retry
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line">
              {rows.map((item) => (
                <Tr
                  key={item.id}
                  onClick={() => setOpen(item)}
                  className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                >
                  <Td className="py-3 pr-3 pl-5">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        setOpen(item);
                      }}
                      className="text-left font-medium text-ink hover:underline"
                    >
                      {eventLabel(item.event)}
                    </button>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-muted">
                      {item.eventId}
                      {item.test && <Badge tone="info">Test</Badge>}
                      {item.replayOf && <Badge tone="brand">Replay</Badge>}
                    </span>
                  </Td>
                  {!endpointId && (
                    <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">
                      {endpointOf(item.endpoint)?.name ?? "Deleted endpoint"}
                    </Td>
                  )}
                  <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                    {formatDateTime(item.at)}
                  </Td>
                  <Td className="px-3 py-3">
                    <HttpStatus code={item.response} />
                  </Td>
                  <Td className="hidden px-3 py-3 text-ink-soft tabular-nums md:table-cell">
                    {item.attempts} / {RETRY_POLICY.attempts}
                  </Td>
                  <Td className="px-3 py-3">
                    <DeliveryBadge status={item.status} />
                  </Td>
                  <Td className="hidden py-3 pr-5 pl-3 whitespace-nowrap text-ink-soft lg:table-cell">
                    {item.nextRetryAt ? formatDateTime(item.nextRetryAt) : "—"}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      )}
      <AnimatePresence>
        {open && (
          <DeliveryModal
            delivery={open}
            endpoint={endpointOf(open.endpoint)}
            canReplay={canManage}
            onReplay={() => {
              replayDelivery(open.id);
              setOpen(null);
            }}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
