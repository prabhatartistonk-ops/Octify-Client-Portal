import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { RISK_SERIES } from "./statusTones";

export function RiskOverview({ risk }) {
  const total = RISK_SERIES.reduce((sum, item) => sum + risk.levels[item.key], 0);
  const topIndicator = Math.max(...risk.indicators.map((item) => item.count), 1);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <div
          className="flex h-3 overflow-hidden rounded-full bg-chart-track"
          role="img"
          aria-label={RISK_SERIES.map((item) => `${item.label} risk ${risk.levels[item.key]}`).join(", ")}
        >
          {total > 0 &&
            RISK_SERIES.map((item) => (
              <span
                key={item.key}
                className={cn("h-full", item.fill)}
                style={{ width: `${(risk.levels[item.key] / total) * 100}%` }}
              />
            ))}
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
          {RISK_SERIES.map((item) => (
            <li key={item.key} className="flex items-center gap-1.5 text-ink-soft">
              <span className={cn("size-2.5 rounded-sm", item.fill)} aria-hidden="true" />
              {item.label}
              <span className="font-semibold text-ink tabular-nums">{formatNumber(risk.levels[item.key])}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">Top risk signals</h3>
        <ul className="mt-2 divide-y divide-line">
          {risk.indicators.map((item) => (
            <li key={item.key} className="flex items-center gap-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate text-ink-soft">{item.label}</span>
              <span
                className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-chart-track sm:block"
                aria-hidden="true"
              >
                <span
                  className="block h-full rounded-full bg-chart-4"
                  style={{ width: `${(item.count / topIndicator) * 100}%` }}
                />
              </span>
              <span className="w-10 text-right font-semibold tabular-nums">{formatNumber(item.count)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
