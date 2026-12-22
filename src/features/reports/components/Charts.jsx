import { cn } from "../../../lib/utils";

// Small, dependency-free charts for reports. Every chart also writes its numbers as text for screen readers.

export function Kpi({ label, value, detail, tone }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p
        className={cn(
          "mt-1 text-2xl font-semibold text-ink tabular-nums",
          tone === "danger" && "text-danger",
          tone === "success" && "text-success",
        )}
      >
        {value}
      </p>
      {detail && <p className="mt-0.5 text-xs text-muted">{detail}</p>}
    </div>
  );
}

const COLORS = ["bg-brand", "bg-success", "bg-warning", "bg-danger", "bg-info", "bg-line-strong"];

// Horizontal bars: [{ label, value, display?, tone? }]
export function BarList({ items, format = (value) => value, empty = "No data for these filters." }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item, index) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-ink">{item.label}</span>
            <span className="shrink-0 text-ink-soft tabular-nums">{item.display ?? format(item.value)}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-500",
                item.tone ?? COLORS[index % 2 === 0 ? 0 : 4],
              )}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Vertical bars over time: [{ label, total, approved, rejected }]
export function Trend({ buckets }) {
  const max = Math.max(1, ...buckets.map((bucket) => bucket.total));
  return (
    <figure>
      <div className="flex h-36 items-end gap-1.5" aria-hidden="true">
        {buckets.map((bucket) => (
          <div
            key={bucket.label}
            title={`${bucket.label}: ${bucket.total} sessions`}
            className="flex h-full flex-1 flex-col justify-end"
          >
            <div
              className="flex flex-col overflow-hidden rounded-t-md transition-[height] duration-500"
              style={{ height: `${(bucket.total / max) * 100}%` }}
            >
              <div className="bg-danger" style={{ flexGrow: bucket.rejected }} />
              <div className="bg-success" style={{ flexGrow: bucket.approved }} />
              <div
                className="bg-brand/60"
                style={{ flexGrow: Math.max(0, bucket.total - bucket.approved - bucket.rejected) }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5 text-[10px] text-muted" aria-hidden="true">
        {buckets.map((bucket, index) => (
          <span key={bucket.label} className="flex-1 truncate text-center">
            {index % 2 === 0 || buckets.length < 8 ? bucket.label : ""}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
        {[
          ["bg-success", "Approved"],
          ["bg-danger", "Rejected"],
          ["bg-brand/60", "Other"],
        ].map(([color, label]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn("size-2 rounded-sm", color)} aria-hidden="true" />
            {label}
          </span>
        ))}
        <span className="sr-only">{buckets.map((bucket) => `${bucket.label}: ${bucket.total}`).join(", ")}</span>
      </figcaption>
    </figure>
  );
}

const DONUT = [
  "var(--color-success)",
  "var(--color-warning)",
  "var(--color-danger)",
  "var(--color-line-strong)",
  "var(--color-brand)",
  "var(--color-info)",
];

// Share of a whole: [{ label, value }]
export function Donut({ items, center }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const stops = items.map((item, index) => {
    const before = items.slice(0, index).reduce((sum, entry) => sum + entry.value, 0);
    const from = total ? (before / total) * 360 : 0;
    const to = total ? ((before + item.value) / total) * 360 : 0;
    return `${DONUT[index % DONUT.length]} ${from}deg ${to}deg`;
  });
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div
        className="relative size-36 shrink-0 rounded-full"
        style={{ background: total ? `conic-gradient(${stops.join(",")})` : "var(--color-surface-muted)" }}
        aria-hidden="true"
      >
        <div className="absolute inset-5 grid place-items-center rounded-full bg-surface text-center">
          <span className="text-xl font-semibold text-ink tabular-nums">{center ?? total}</span>
        </div>
      </div>
      <ul className="flex min-w-40 flex-1 flex-col gap-2 text-sm">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-sm"
              style={{ background: DONUT[index % DONUT.length] }}
              aria-hidden="true"
            />
            <span className="flex-1 text-ink">{item.label}</span>
            <span className="text-ink-soft tabular-nums">
              {item.value} · {total ? Math.round((item.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
