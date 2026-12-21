import { CardHeader } from "../../../components/ui/Card";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";

// Every onboarding step and decision is recorded (PR-022). Newest first.
export function DecisionHistory({ history }) {
  const items = [...history].reverse();
  return (
    <section aria-labelledby="history-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={<span id="history-title">History</span>}
        description="Every change to your application and each Octify decision."
      />
      <ol className="flex flex-col px-6 py-5">
        {items.map((item, index) => (
          <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {index < items.length - 1 && (
              <span className="absolute top-4 bottom-0 left-[5px] w-px bg-line" aria-hidden="true" />
            )}
            <span
              className={cn(
                "relative mt-1.5 size-[11px] shrink-0 rounded-full border-2",
                item.actor === "Octify" ? "border-brand bg-brand-soft" : "border-line-strong bg-surface",
              )}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{item.title}</p>
              {item.note && <p className="mt-0.5 text-sm text-ink-soft">{item.note}</p>}
              <p className="mt-0.5 text-xs text-muted">
                {item.actor === "Octify" ? "Octify review team" : "Your team"} · {formatDateTime(item.at)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
