import { useMemo, useState } from "react";
import { Lock, RotateCcw, ScrollText, Search, ShieldCheck } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { SelectBase } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { LOG_TYPES } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";

const ALL = "all";
const TONES = {
  failure: "danger",
  deletion: "warning",
  credential: "warning",
  connection: "brand",
  migration: "info",
  access: "neutral",
  upload: "neutral",
};

/*
  11.5 Storage access logs (PR-269, PR-275, PR-277, PR-278): connection and credential changes, file access,
  uploads, deletions, migrations and failures. Credentials never appear here.
*/
export default function LogsPage() {
  const { canSeeLogs } = useStorageContext();
  const logs = useStorageStore((state) => state.logs);
  const [type, setType] = useState(ALL);
  const [actor, setActor] = useState(ALL);
  const [query, setQuery] = useState("");
  const actors = useMemo(() => [...new Set(logs.map((item) => item.actor))], [logs]);
  const rows = logs.filter(
    (item) =>
      (type === ALL || item.type === type) &&
      (actor === ALL || item.actor === actor) &&
      (!query.trim() || `${item.text} ${item.ref ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const filtered = type !== ALL || actor !== ALL || query;
  const who = (id) => (id === "platform" ? "Octify platform" : (memberName(id) ?? "Your team"));

  if (!canSeeLogs)
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
        <Lock className="size-6 text-muted" aria-hidden="true" />
        <p className="font-semibold">You can't open storage logs</p>
        <p className="max-w-sm text-sm text-muted">They need storage access or audit permission.</p>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <ScrollText className="size-5 text-muted" aria-hidden="true" />
            Access logs
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Activity"
            size="sm"
            prefix="Activity"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(LOG_TYPES).map(([value, label]) => ({ value, label })),
            ]}
            value={type}
            onChange={setType}
            className="w-fit"
            menuClassName="w-52"
          />
          <SelectBase
            aria-label="Done by"
            size="sm"
            prefix="By"
            options={[{ value: ALL, label: "Anyone" }, ...actors.map((value) => ({ value, label: who(value) }))]}
            value={actor}
            onChange={setActor}
            className="w-fit"
            menuClassName="w-52"
          />
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setType(ALL);
                setActor(ALL);
                setQuery("");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-fg hover:bg-brand-soft"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <label className="relative w-full sm:ml-auto sm:w-60">
            <span className="sr-only">Search logs</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Session, file or text"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">No activity matches these filters.</p>
        ) : (
          <ol className="divide-y divide-line">
            {rows.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start gap-3 px-4 py-3 sm:px-5">
                <Badge tone={TONES[item.type]} className="mt-0.5 w-32 justify-center">
                  {LOG_TYPES[item.type]}
                </Badge>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">{item.text}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {who(item.actor)} · {formatDateTime(item.at)}
                    {item.ref && (
                      <>
                        {" · "}
                        <span className="font-mono">{item.ref}</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Recorded by the platform and can't be edited. Keys, secrets and sign-in details never appear in logs.
      </p>
    </div>
  );
}
