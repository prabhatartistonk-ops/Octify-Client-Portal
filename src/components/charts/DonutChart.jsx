import { formatNumber } from "../../lib/formatters";
import { cn } from "../../lib/utils";
import { SERIES_TONES } from "./chartTones";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const percent = (value, total) => (total ? Math.round((value / total) * 100) : 0);

/*
  The portal's donut chart, first used for session status on the Dashboard.
  parts: [{ key, label, value, fill?, stroke? }]. Parts without colours take them from SERIES_TONES in order.
*/
export function DonutChart({ parts, centerLabel = "total", label, format = formatNumber, className }) {
  const toned = parts.map((part, index) => ({
    key: part.label,
    ...SERIES_TONES[index % SERIES_TONES.length],
    ...part,
  }));
  const total = toned.reduce((sum, part) => sum + part.value, 0);
  const drawn = toned.filter((part) => part.value > 0);
  const gap = drawn.length > 1 ? 1.6 : 0;
  const summary = toned.map((part) => `${part.label} ${percent(part.value, total)}%`).join(", ");
  const segments = drawn.reduce((list, part) => {
    const start = list.length ? list[list.length - 1].end : 0;
    return [...list, { ...part, start, end: start + (part.value / total) * CIRCUMFERENCE }];
  }, []);

  return (
    <div className={cn("flex flex-col items-center gap-6 sm:flex-row", className)}>
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`${label}: ${summary}`}>
          <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11" className="stroke-chart-track" />
          {segments.map((part) => (
            <circle
              key={part.key}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              strokeWidth="11"
              className={part.stroke}
              strokeDasharray={`${Math.max(part.end - part.start - gap, 0)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-part.start}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-semibold tabular-nums">{format(total)}</p>
            <p className="text-xs text-muted">{centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="flex w-full min-w-0 flex-col gap-2">
        {toned.map((part) => (
          <li key={part.key} className="flex items-center gap-2.5 text-sm">
            <span className={cn("size-2.5 shrink-0 rounded-sm", part.fill)} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-ink-soft">{part.label}</span>
            <span className="font-semibold tabular-nums">{format(part.value)}</span>
            <span className="w-10 text-right text-xs text-muted tabular-nums">{percent(part.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
