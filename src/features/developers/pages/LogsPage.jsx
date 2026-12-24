import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RotateCcw, ScrollText, Search, ShieldCheck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { formatDateTime } from "../../../lib/formatters";
import { CodeBlock, CopyButton, EnvBadge, HttpStatus, Method } from "../components/DevParts";
import { API_AREAS } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { maskedKey } from "../utils/dev";
import { TablePager } from "../../../components/ui/TablePager";
import { usePagination } from "../../../hooks/usePagination";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const RESULTS = {
  ok: { label: "Successful (2xx)", test: (status) => status < 300 },
  client: { label: "Request errors (4xx)", test: (status) => status >= 400 && status < 500 },
  server: { label: "Server errors (5xx)", test: (status) => status >= 500 },
};

/*
  10.4 API request logs (PR-228): time, endpoint, method, status, processing time, tracking ID and error code.
  Passwords, secrets, one-time codes and customer details are never logged.
*/
export default function LogsPage() {
  const { environment } = useDevContext();
  const [params] = useSearchParams();
  const logs = useDevStore((state) => state.logs);
  const keys = useDevStore((state) => state.keys);
  const [filters, setFilters] = useState({ result: ALL, method: ALL, endpoint: ALL, key: params.get("key") ?? ALL });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const keyOf = (id) => keys.find((key) => key.id === id);

  const rows = useMemo(
    () =>
      logs.filter(
        (log) =>
          log.environment === environment &&
          (filters.result === ALL || RESULTS[filters.result].test(log.status)) &&
          (filters.method === ALL || log.method === filters.method) &&
          (filters.endpoint === ALL || log.template === filters.endpoint) &&
          (filters.key === ALL || log.key === filters.key) &&
          (!query.trim() ||
            `${log.id} ${log.path} ${log.errorCode ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [logs, environment, filters, query],
  );
  const pager = usePagination(rows, JSON.stringify([environment, filters, query]));
  const filtered = Object.values(filters).some((value) => value !== ALL) || query;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <ScrollText className="size-5 text-muted" aria-hidden="true" />
            Request logs
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          <EnvBadge environment={environment} />
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Result"
            size="sm"
            prefix="Result"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(RESULTS).map(([value, info]) => ({ value, label: info.label })),
            ]}
            value={filters.result}
            onChange={(result) => setFilters((current) => ({ ...current, result }))}
            className="w-fit"
            menuClassName="w-52"
          />
          <SelectBase
            aria-label="Method"
            size="sm"
            prefix="Method"
            options={[ALL, "GET", "POST"].map((value) => ({ value, label: value === ALL ? "All" : value }))}
            value={filters.method}
            onChange={(method) => setFilters((current) => ({ ...current, method }))}
            className="w-fit"
            menuClassName="w-36"
          />
          <SelectBase
            aria-label="Endpoint"
            size="sm"
            prefix="Endpoint"
            options={[
              { value: ALL, label: "All" },
              ...API_AREAS.map((area) => ({ value: area.path, label: area.label, description: area.path })),
            ]}
            value={filters.endpoint}
            onChange={(endpoint) => setFilters((current) => ({ ...current, endpoint }))}
            className="w-fit"
            menuClassName="w-72"
          />
          <SelectBase
            aria-label="API key"
            size="sm"
            prefix="Key"
            options={[
              { value: ALL, label: "All" },
              ...keys
                .filter((key) => key.environment === environment)
                .map((key) => ({ value: key.id, label: key.name, description: maskedKey(key) })),
            ]}
            value={filters.key}
            onChange={(key) => setFilters((current) => ({ ...current, key }))}
            className="w-fit"
            menuClassName="w-64"
          />
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setFilters({ result: ALL, method: ALL, endpoint: ALL, key: ALL });
                setQuery("");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <label className="relative w-full sm:ml-auto sm:w-60">
            <span className="sr-only">Search requests</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tracking ID, path or error code"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">
            {filtered ? "No requests match these filters." : `No requests in ${environment} yet.`}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[900px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Request
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Error code
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 text-right font-medium md:table-cell">
                    Time taken
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">
                    Tracking ID
                  </Th>
                  <Th scope="col" className="hidden py-3 pr-5 pl-3 font-medium md:table-cell">
                    When
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {pager.shown.map((log) => (
                  <Tr
                    key={log.id}
                    onClick={() => setOpen(log)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <Td className="py-2.5 pr-3 pl-5">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpen(log);
                        }}
                        className="flex min-w-0 items-center gap-2 text-left"
                      >
                        <Method method={log.method} />
                        <span className="truncate font-mono text-[13px] text-ink hover:underline">{log.path}</span>
                      </button>
                      <span className="mt-0.5 block pl-14 text-xs text-muted">{keyOf(log.key)?.name}</span>
                    </Td>
                    <Td className="px-3 py-2.5">
                      <HttpStatus code={log.status} />
                    </Td>
                    <Td className="hidden px-3 py-2.5 font-mono text-xs text-ink-soft md:table-cell">
                      {log.errorCode ?? "—"}
                    </Td>
                    <Td className="hidden px-3 py-2.5 text-right text-ink-soft tabular-nums md:table-cell">
                      {log.durationMs} ms
                    </Td>
                    <Td className="hidden px-3 py-2.5 font-mono text-xs text-muted lg:table-cell">{log.id}</Td>
                    <Td className="hidden py-2.5 pr-5 pl-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {formatDateTime(log.at)}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        {rows.length > 0 && <TablePager pager={pager} label="Request log pages" note="newest first" />}
      </section>
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Logs never hold passwords, API secrets, one-time codes or customer details. Share the tracking ID with support
        to look into a request.
      </p>
      <AnimatePresence>
        {open && <LogModal log={open} keyItem={keyOf(open.key)} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </div>
  );
}

function LogModal({ log, keyItem, onClose }) {
  const response = log.errorCode
    ? { error: { code: log.errorCode, message: log.message, request_id: log.id } }
    : { status: "ok", request_id: log.id, data: { "…": "requested information" } };
  return (
    <Modal
      title={`${log.method} ${log.path}`}
      description={formatDateTime(log.at)}
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {[
            ["Status", <HttpStatus key="s" code={log.status} />],
            ["Time taken", `${log.durationMs} ms`],
            [
              "Tracking ID",
              <span key="t" className="inline-flex items-center gap-1 font-mono text-xs">
                {log.id}
                <CopyButton value={log.id} label="Copy ID" />
              </span>,
            ],
            ["API key", keyItem ? `${keyItem.name} · ${maskedKey(keyItem)}` : "—"],
            ["Error code", log.errorCode ?? "—"],
            ["Idempotency key", log.idempotencyKey ?? "Not used"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-0.5 text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <CodeBlock label="Response summary" code={JSON.stringify(response, null, 2)} />
        <p className="text-xs text-muted">
          Request and response bodies aren't kept in logs, so no customer data or secrets can leak from here.
        </p>
      </div>
    </Modal>
  );
}
