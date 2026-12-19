import { useState } from "react";
import { formatNumber } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { OUTCOME_SERIES } from "./statusTones";

function niceMax(value) {
  if (value <= 0) return 10;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((n) => n * power >= value);
  return step * power;
}

export function VolumeChart({ series }) {
  const [active, setActive] = useState(null);
  const shown = active ?? series.length - 1;
  const top = niceMax(Math.max(...series.map((row) => row.approved + row.review + row.rejected), 0));
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  const labelEvery = series.length > 7 ? Math.ceil(series.length / 6) : 1;
  const point = series[shown];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" aria-live="polite">
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{point?.label}</span>
          {point && (
            <>
              {" · "}
              {formatNumber(point.approved + point.review + point.rejected)} completed
            </>
          )}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          {OUTCOME_SERIES.map((item) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-sm", item.fill)} aria-hidden="true" />
              {item.label}
              {point && <span className="font-semibold text-ink tabular-nums">{formatNumber(point[item.key])}</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-3">
        <div
          className="flex h-56 flex-col justify-between pb-6 text-right text-[11px] text-muted tabular-nums"
          aria-hidden="true"
        >
          {ticks.map((tick) => (
            <span key={tick} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
              {formatNumber(Math.round(top * tick))}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
            aria-hidden="true"
          >
            {ticks.map((tick) => (
              <span key={tick} className={cn("border-t border-dashed border-line", tick === 0 && "border-solid")} />
            ))}
          </div>

          <div
            className="relative flex h-56 items-end gap-[3px] sm:gap-1.5"
            role="group"
            aria-label="Completed verifications by outcome"
            onMouseLeave={() => setActive(null)}
          >
            {series.map((row, index) => {
              const total = row.approved + row.review + row.rejected;
              const isActive = index === shown;
              return (
                <button
                  key={row.label + index}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  aria-label={`${row.label}: ${row.approved} approved, ${row.review} manual review, ${row.rejected} rejected`}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-md focus-visible:outline-offset-0"
                >
                  <span className="flex h-[calc(100%-1.5rem)] w-full max-w-9 flex-col justify-end">
                    <span
                      className={cn(
                        "flex w-full flex-col-reverse overflow-hidden rounded-t-[5px] transition-opacity",
                        active !== null && !isActive && "opacity-45",
                      )}
                      style={{ height: `${(total / top) * 100}%` }}
                    >
                      {OUTCOME_SERIES.map((item) => (
                        <span
                          key={item.key}
                          className={cn("w-full shrink-0", item.fill)}
                          style={{ height: total ? `${(row[item.key] / total) * 100}%` : 0 }}
                        />
                      ))}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-4 text-[11px] leading-4 whitespace-nowrap text-muted",
                      index % labelEvery !== 0 && "invisible",
                      isActive && "font-semibold text-ink",
                    )}
                  >
                    {row.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
