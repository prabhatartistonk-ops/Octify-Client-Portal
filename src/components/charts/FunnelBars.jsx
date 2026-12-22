import { formatNumber } from "../../lib/formatters";

// The portal's funnel, first used for customer drop-off on the Dashboard. steps: [{ key, label, count }].
export function FunnelBars({ steps }) {
  const first = steps[0]?.count ?? 0;
  const biggest = steps.slice(1).reduce(
    (worst, step, index) => {
      const lost = steps[index].count - step.count;
      return lost > worst.lost ? { lost, label: step.label } : worst;
    },
    { lost: 0, label: null },
  );

  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-3">
        {steps.map((step, index) => {
          const share = first ? step.count / first : 0;
          const lost = index > 0 ? steps[index - 1].count - step.count : 0;
          return (
            <li key={step.key} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-ink-soft">{step.label}</span>
                <span className="font-semibold tabular-nums">
                  {formatNumber(step.count)}
                  <span className="ml-1.5 text-xs font-normal text-muted">{Math.round(share * 100)}%</span>
                </span>
              </div>
              <div className="flex h-6 items-center gap-2" aria-hidden="true">
                <div className="h-full rounded-md bg-chart-1/85" style={{ width: `${share * 100}%` }} />
              </div>
              {lost > 0 && <span className="text-xs text-danger tabular-nums">−{formatNumber(lost)} dropped here</span>}
            </li>
          );
        })}
      </ol>
      {biggest.label && (
        <p className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-soft">
          Most customers stop before <span className="font-semibold text-ink">{biggest.label.toLowerCase()}</span>.
        </p>
      )}
    </div>
  );
}
