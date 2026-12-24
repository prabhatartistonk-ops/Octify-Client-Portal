import { useMemo, useState } from "react";
import { FileStack, Lock, Plus, RotateCcw, Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select, SelectBase } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_WORKSPACES, memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CheckGroup, FixedRules } from "../../workflows/components/builder/parts";
import { REQUEST_DATA, REQUEST_STATUSES, REQUEST_TYPES } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const SENSITIVE = ["Identity documents", "Facial images", "Liveness recordings"];

/*
  11.7 Data requests (PR-281 to PR-286, PR-442): deletion, access, correction and export, each tracked from
  request to completion with approvals and exceptions.
*/
export default function RequestsPage() {
  const { canHandleRequests } = useStorageContext();
  const requests = useStorageStore((state) => state.requests);
  const [filters, setFilters] = useState({ type: ALL, status: ALL });
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState(null);
  const rows = useMemo(
    () =>
      requests.filter(
        (item) =>
          (filters.type === ALL || item.type === filters.type) &&
          (filters.status === ALL || item.status === filters.status) &&
          (!query.trim() ||
            `${item.id} ${item.subject} ${item.reason}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [requests, filters, query],
  );
  const opened = requests.find((item) => item.id === openId);

  if (!canHandleRequests)
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
        <Lock className="size-6 text-muted" aria-hidden="true" />
        <p className="font-semibold">You can't open data requests</p>
        <p className="max-w-sm text-sm text-muted">Ask an Admin or Manager.</p>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
            <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
              <FileStack className="size-5 text-muted" aria-hidden="true" />
              Data requests
              <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
            </h2>
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden="true" />
              New request
            </Button>
          </header>
          <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
            <SelectBase
              aria-label="Type"
              size="sm"
              prefix="Type"
              options={[
                { value: ALL, label: "All" },
                ...Object.entries(REQUEST_TYPES).map(([value, info]) => ({ value, label: info.label })),
              ]}
              value={filters.type}
              onChange={(type) => setFilters((current) => ({ ...current, type }))}
              className="w-fit"
              menuClassName="w-44"
            />
            <SelectBase
              aria-label="Status"
              size="sm"
              prefix="Status"
              options={[
                { value: ALL, label: "All" },
                ...Object.keys(REQUEST_STATUSES).map((value) => ({ value, label: value })),
              ]}
              value={filters.status}
              onChange={(status) => setFilters((current) => ({ ...current, status }))}
              className="w-fit"
              menuClassName="w-60"
            />
            {(filters.type !== ALL || filters.status !== ALL || query) && (
              <button
                type="button"
                onClick={() => {
                  setFilters({ type: ALL, status: ALL });
                  setQuery("");
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
            <label className="relative w-full sm:ml-auto sm:w-56">
              <span className="sr-only">Search requests</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ID, customer or reason"
                className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
              />
            </label>
          </div>
          {rows.length === 0 ? (
            <p className="px-6 py-16 text-center text-sm text-muted">No requests match.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table className="w-full text-left text-sm md:min-w-[820px]">
                <THead className="text-xs whitespace-nowrap text-muted">
                  <Tr className="border-b border-line">
                    <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                      Request
                    </Th>
                    <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                      Data
                    </Th>
                    <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                      Requested
                    </Th>
                    <Th scope="col" className="py-3 pr-5 pl-3 font-medium">
                      Status
                    </Th>
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {rows.map((item) => (
                    <Tr
                      key={item.id}
                      onClick={() => setOpenId(item.id)}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <Td className="py-3 pr-3 pl-5">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setOpenId(item.id);
                          }}
                          className="text-left"
                        >
                          <span className="flex items-center gap-2 font-semibold text-ink hover:underline">
                            {REQUEST_TYPES[item.type].label}
                            <span className="font-mono text-xs font-normal text-muted">{item.id}</span>
                          </span>
                          <span className="block font-mono text-xs text-ink-soft">{item.subject}</span>
                        </button>
                      </Td>
                      <Td className="hidden max-w-64 px-3 py-3 text-ink-soft md:table-cell">{item.data.join(", ")}</Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap md:table-cell">
                        <span className="text-ink-soft">{formatDateTime(item.requestedAt)}</span>
                        <span className="block text-xs text-muted">{memberName(item.requestedBy) ?? "Your team"}</span>
                      </Td>
                      <Td className="py-3 pr-5 pl-3 whitespace-nowrap">
                        <Badge tone={REQUEST_STATUSES[item.status]} dot>
                          {item.status}
                        </Badge>
                        {item.exceptions.length > 0 && (
                          <span className="mt-1 block text-xs text-muted">{item.exceptions.length} exception</span>
                        )}
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
          )}
        </section>
        <FixedRules
          title="Good to know"
          items={[
            "Deleting identity documents, faces or liveness recordings needs a second approval",
            "Legal retention and legal holds can block a deletion; the reason is recorded as an exception",
            "Corrections keep the original value in the history",
            "Exports and copies are delivered securely and only to the people allowed",
            "Deleted data is never restored from backups into live systems",
            "Backups of your own storage stay your responsibility unless agreed otherwise",
          ]}
        />
      </div>
      <AnimatePresence>
        {creating && <NewRequestModal onClose={() => setCreating(false)} />}
        {opened && <RequestModal request={opened} onClose={() => setOpenId(null)} />}
      </AnimatePresence>
    </div>
  );
}

function NewRequestModal({ onClose }) {
  const { userId } = useStorageContext();
  const submitRequest = useStorageStore((state) => state.submitRequest);
  const [values, setValues] = useState({
    type: "deletion",
    subject: "",
    workspace: DEMO_WORKSPACES[0].id,
    data: [],
    reason: "",
    field: "",
    value: "",
  });
  const [errors, setErrors] = useState({});
  const set = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };
  const sensitive = values.type === "deletion" && values.data.some((item) => SENSITIVE.includes(item));
  const workspaceExport = values.type === "export";

  const submit = () => {
    const next = {};
    if (!workspaceExport && !/^(CUST-|ses_)[\w-]{3,}$/i.test(values.subject.trim()))
      next.subject = "Enter a customer reference (CUST-…) or session ID (ses_…).";
    if (values.type !== "correction" && !values.data.length) next.data = "Choose what the request covers.";
    if (values.type === "correction" && (!values.field.trim() || !values.value.trim()))
      next.field = "Say which value is wrong and what it should be.";
    if (values.reason.trim().length < 5) next.reason = "Give a short reason. It's kept with the request.";
    if (Object.keys(next).length) return setErrors(next);
    submitRequest(
      {
        type: values.type,
        subject: workspaceExport
          ? `Workspace: ${DEMO_WORKSPACES.find((item) => item.id === values.workspace).name}`
          : values.subject.trim(),
        data: values.type === "correction" ? ["OCR information"] : values.data,
        reason:
          values.type === "correction"
            ? `${values.field.trim()} should be ${values.value.trim()}. ${values.reason.trim()}`
            : values.reason.trim(),
        approval: { needed: sensitive, by: null, at: null },
        delivery:
          values.type === "export"
            ? "Secure download link for the requester only, valid 7 days"
            : values.type === "access"
              ? "Secure link sent to the customer, valid 7 days"
              : undefined,
      },
      userId,
    );
    onClose();
  };

  return (
    <Modal
      title="New data request"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{sensitive ? "Submit for approval" : "Submit request"}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(REQUEST_TYPES).map(([value, info]) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-colors",
                values.type === value ? "border-brand bg-brand-soft/40" : "border-line hover:bg-surface-muted/60",
              )}
            >
              <input
                type="radio"
                name="requestType"
                checked={values.type === value}
                onChange={() => set({ type: value, data: [] })}
                className="mt-0.5 size-4 accent-brand"
              />
              <span>
                <span className="block text-sm font-medium text-ink">{info.label}</span>
                <span className="block text-xs text-muted">{info.text}</span>
              </span>
            </label>
          ))}
        </div>
        {workspaceExport ? (
          <Select
            label="Workspace"
            options={DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name }))}
            value={values.workspace}
            onChange={(workspace) => set({ workspace })}
          />
        ) : (
          <Input
            label="Customer reference or session ID"
            value={values.subject}
            onChange={(event) => set({ subject: event.target.value })}
            error={errors.subject}
            className="font-mono"
            required
          />
        )}
        {values.type === "correction" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Value to fix"
              placeholder="e.g. Date of birth"
              value={values.field}
              onChange={(event) => set({ field: event.target.value })}
              error={errors.field}
            />
            <Input
              label="Correct value"
              value={values.value}
              onChange={(event) => set({ value: event.target.value })}
            />
          </div>
        ) : (
          <div>
            <CheckGroup
              label="What it covers"
              options={REQUEST_DATA}
              values={values.data}
              onChange={(data) => set({ data })}
            />
            {errors.data && <p className="mt-1.5 text-sm text-danger">{errors.data}</p>}
          </div>
        )}
        <Textarea
          label="Reason"
          rows={2}
          maxLength={200}
          value={values.reason}
          onChange={(event) => set({ reason: event.target.value })}
          error={errors.reason}
          required
        />
        {sensitive && (
          <p className="rounded-xl bg-warning-soft px-3.5 py-3 text-sm text-warning">
            This deletes sensitive data, so another Admin or Manager must approve it first.
          </p>
        )}
        {values.type === "export" && (
          <p className="text-xs text-muted">Delivered as a secure download link for you only, valid for 7 days.</p>
        )}
      </div>
    </Modal>
  );
}

function RequestModal({ request, onClose }) {
  const { userId } = useStorageContext();
  const decideRequest = useStorageStore((state) => state.decideRequest);
  const waiting = request.status === "Waiting for approval";
  const own = request.requestedBy === userId;
  const rows = [
    ["Type", REQUEST_TYPES[request.type].label],
    [
      "About",
      <span key="s" className="font-mono text-[13px]">
        {request.subject}
      </span>,
    ],
    ["Information", request.data.join(", ")],
    ["Reason", request.reason],
    ["Requested by", `${memberName(request.requestedBy) ?? "Your team"} · ${formatDateTime(request.requestedAt)}`],
    [
      "Approval",
      !request.approval.needed
        ? "Not needed"
        : request.approval.by
          ? `${memberName(request.approval.by)} · ${formatDateTime(request.approval.at)}`
          : "Waiting",
    ],
    ...(request.delivery ? [["Delivery", request.delivery]] : []),
    ["Completed", request.completedAt ? formatDateTime(request.completedAt) : "—"],
    ...(request.note ? [["Note", request.note]] : []),
  ];
  return (
    <Modal
      title={`${REQUEST_TYPES[request.type].label} request ${request.id}`}
      description={request.status}
      size="lg"
      onClose={onClose}
      footer={
        waiting && !own ? (
          <>
            <Button
              variant="outline"
              onClick={() => {
                decideRequest(request.id, userId, false);
                onClose();
              }}
            >
              Reject
            </Button>
            <Button
              onClick={() => {
                decideRequest(request.id, userId, true);
                onClose();
              }}
            >
              Approve
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-sm text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {request.exceptions.length > 0 && (
        <div className="mt-4 rounded-xl bg-info-soft px-3.5 py-3 text-sm text-info">
          <p className="font-medium">Exceptions</p>
          <ul className="mt-1 list-disc pl-5">
            {request.exceptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {waiting && own && <p className="mt-4 text-sm text-muted">Another Admin or Manager must approve your request.</p>}
    </Modal>
  );
}
