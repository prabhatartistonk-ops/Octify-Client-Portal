import { formatNumber } from "../../../lib/formatters";

export function CountryBars({ countries }) {
  const max = Math.max(...countries.map((country) => country.count), 1);
  const total = countries.reduce((sum, country) => sum + country.count, 0);
  return (
    <ul className="flex flex-col gap-3.5">
      {countries.map((country) => (
        <li key={country.code} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-ink-soft">
              <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted">
                {country.code}
              </span>
              {country.name}
            </span>
            <span className="font-semibold tabular-nums">
              {formatNumber(country.count)}
              <span className="ml-1.5 text-xs font-normal text-muted">
                {total ? Math.round((country.count / total) * 100) : 0}%
              </span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-chart-track" aria-hidden="true">
            <div className="h-full rounded-full bg-chart-1" style={{ width: `${(country.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
