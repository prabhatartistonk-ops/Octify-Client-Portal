import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function OutcomeDonut({ totals }) {
  const parts = [
    { key: "approved", label: "Approved", value: totals.approved, stroke: "stroke-chart-2", fill: "bg-chart-2" },
    { key: "review", label: "Manual review", value: totals.review, stroke: "stroke-chart-3", fill: "bg-chart-3" },
    { key: "rejected", label: "Rejected", value: totals.rejected, stroke: "stroke-chart-4", fill: "bg-chart-4" },
    {
      key: "abandoned",
      label: "Abandoned",
      value: totals.abandoned,
      stroke: "stroke-line-strong",
      fill: "bg-line-strong",
    },
  ];
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let offset = 0;
  const summary = parts
    .map((part) => `${part.label} ${total ? Math.round((part.value / total) * 100) : 0}%`)
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row xl:flex-col">
      <div className="relative size-40 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="size-full -rotate-90"
          role="img"
          aria-label={`Session outcomes: ${summary}`}
        >
          <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11" className="stroke-chart-track" />
          {total > 0 &&
            parts.map((part) => {
              const length = (part.value / total) * CIRCUMFERENCE;
              const gap = parts.filter((p) => p.value > 0).length > 1 ? 1.6 : 0;
              const circle = (
                <circle
                  key={part.key}
                  cx="50"
                  cy="50"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="11"
                  className={part.stroke}
                  strokeDasharray={`${Math.max(length - gap, 0)} ${CIRCUMFERENCE}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += length;
              return circle;
            })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-semibold tabular-nums">{formatNumber(total)}</p>
            <p className="text-xs text-muted">sessions</p>
          </div>
        </div>
      </div>
      <ul className="flex w-full flex-col gap-2.5">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-2.5 text-sm">
            <span className={cn("size-2.5 shrink-0 rounded-sm", part.fill)} aria-hidden="true" />
            <span className="flex-1 text-ink-soft">{part.label}</span>
            <span className="font-semibold tabular-nums">{formatNumber(part.value)}</span>
            <span className="w-11 text-right text-xs text-muted tabular-nums">
              {total ? Math.round((part.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
