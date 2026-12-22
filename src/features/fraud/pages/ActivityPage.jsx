import { useMemo, useState } from "react";
import { Ban, History, Settings2, ShieldAlert, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { SelectBase } from "../../../components/ui/Select";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { useFraudStore } from "../stores/useFraudStore";

const ALL = "all";
const AREAS = {
  rules: { label: "Fraud rules", icon: ShieldAlert },
  blocklist: { label: "Blocklist", icon: Ban },
  allowlist: { label: "Allowlist", icon: ShieldCheck },
  risk: { label: "Risk levels", icon: SlidersHorizontal },
  settings: { label: "Duplicate checks", icon: Settings2 },
};

// Audit trail of fraud and risk changes (PR-179, PR-180, PR-188). Read only, newest first.
export default function ActivityPage() {
  const activity = useFraudStore((state) => state.activity);
  const [area, setArea] = useState(ALL);
  const rows = useMemo(() => activity.filter((item) => area === ALL || item.area === area), [activity, area]);

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
          <History className="size-5 text-muted" aria-hidden="true" />
          Activity
          <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
        </h2>
        <SelectBase
          aria-label="Area"
          size="sm"
          prefix="Area"
          options={[
            { value: ALL, label: "All" },
            ...Object.entries(AREAS).map(([value, info]) => ({ value, label: info.label })),
          ]}
          value={area}
          onChange={setArea}
          className="w-fit"
          menuClassName="w-52"
        />
      </header>
      {rows.length === 0 ? (
        <p className="px-6 py-16 text-center text-sm text-muted">No changes yet.</p>
      ) : (
        <ol className="divide-y divide-line">
          {rows.map((item) => {
            const Icon = AREAS[item.area].icon;
            return (
              <li key={item.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-muted text-muted">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">{item.text}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {AREAS[item.area].label} · {memberName(item.by) ?? "Your team"} · {formatDateTime(item.at)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
