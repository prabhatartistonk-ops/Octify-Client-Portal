import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { STATUS_SERIES } from "./statusTones";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const percent = (value, total) => (total ? Math.round((value / total) * 100) : 0);

export function StatusDonut({ totals }) {
  const parts = STATUS_SERIES.map((item) => ({ ...item, value: totals[item.key] ?? 0 }));
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const drawn = parts.filter((part) => part.value > 0);
  const gap = drawn.length > 1 ? 1.6 : 0;
  const summary = parts.map((part) => `${part.label} ${percent(part.value, total)}%`).join(", ");

  const segments = drawn.reduce((list, part) => {
    const start = list.length ? list[list.length - 1].end : 0;
    return [...list, { ...part, start, end: start + (part.value / total) * CIRCUMFERENCE }];
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row xl:flex-col">
      <div className="relative size-40 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="size-full -rotate-90"
          role="img"
          aria-label={`Session status: ${summary}`}
        >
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
            <p className="text-2xl font-semibold tabular-nums">{formatNumber(total)}</p>
            <p className="text-xs text-muted">sessions</p>
          </div>
        </div>
      </div>
      <ul className="flex w-full flex-col gap-2">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-2.5 text-sm">
            <span className={cn("size-2.5 shrink-0 rounded-sm", part.fill)} aria-hidden="true" />
            <span className="flex-1 text-ink-soft">{part.label}</span>
            <span className="font-semibold tabular-nums">{formatNumber(part.value)}</span>
            <span className="w-10 text-right text-xs text-muted tabular-nums">{percent(part.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
