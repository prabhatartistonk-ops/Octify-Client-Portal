import { formatNumber } from "../../../lib/formatters";

export function RankedBars({ items, shareOf, unit = "sessions" }) {
  const max = Math.max(...items.map((item) => item.count), 1);
  const base = shareOf ?? items.reduce((sum, item) => sum + item.count, 0);
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-ink-soft">
              {item.tag && (
                <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted">
                  {item.tag}
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {formatNumber(item.count)}
              <span className="sr-only"> {unit}</span>
              <span className="ml-1.5 text-xs font-normal text-muted">
                {base ? Math.round((item.count / base) * 100) : 0}%
              </span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-chart-track" aria-hidden="true">
            <div className="h-full rounded-full bg-chart-1" style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
