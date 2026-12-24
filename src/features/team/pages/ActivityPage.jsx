import { useMemo, useState } from "react";
import { History, Search } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { SelectBase } from "../../../components/ui/Select";
import { formatDateTime } from "../../../lib/formatters";
import { ACTIVITY_AREAS } from "../data/teamConfig";
import { useTeamStore } from "../stores/useTeamStore";

const ALL = "all";

// Team activity (13.4: "team activities are recorded"). Read-only: entries are never changed or removed.
export default function ActivityPage() {
  const activity = useTeamStore((state) => state.activity);
  const members = useTeamStore((state) => state.members);
  const [area, setArea] = useState(ALL);
  const [query, setQuery] = useState("");
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Octify";

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const names = Object.fromEntries(members.map((member) => [member.id, member.name]));
    return activity.filter(
      (item) =>
        (area === ALL || item.area === area) &&
        (!term || `${item.text} ${names[item.actor] ?? ""}`.toLowerCase().includes(term)),
    );
  }, [activity, area, query, members]);

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
          <History className="size-5 text-muted" aria-hidden="true" />
          Activity
        </h2>
        <p className="w-full text-sm text-muted sm:w-auto">Kept for audit. Entries can't be changed or deleted.</p>
      </header>
      <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
        <SelectBase
          aria-label="Area"
          size="sm"
          prefix="Area"
          options={[
            { value: ALL, label: "All" },
            ...Object.entries(ACTIVITY_AREAS).map(([value, label]) => ({ value, label })),
          ]}
          value={area}
          onChange={setArea}
          className="w-fit"
          menuClassName="w-48"
        />
        <label className="relative w-full sm:ml-auto sm:w-64">
          <span className="sr-only">Search activity</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Person or action"
            className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
          />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="px-6 py-16 text-center text-sm text-muted">No activity matches.</p>
      ) : (
        <ol className="divide-y divide-line">
          {rows.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
              <time dateTime={item.at} className="w-36 shrink-0 text-xs text-muted tabular-nums">
                {formatDateTime(item.at)}
              </time>
              <p className="min-w-0 flex-1 basis-60 text-ink">
                <span className="font-medium">{who(item.actor)}</span>{" "}
                <span className="text-ink-soft">· {item.text}</span>
              </p>
              <Badge>{ACTIVITY_AREAS[item.area]}</Badge>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
