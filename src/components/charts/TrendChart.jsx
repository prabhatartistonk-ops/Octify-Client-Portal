import { useState } from "react";
import { formatNumber } from "../../lib/formatters";

function niceMax(value) {
  if (value <= 0) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((n) => n * power >= value);
  return step * power;
}

const toPoints = (values, top) =>
  values.map((value, index) => {
    const x = values.length === 1 ? 500 : (index / (values.length - 1)) * 1000;
    const y = 200 - (value / top) * 200;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

/*
  The portal's line chart, first used for verification volume on the Dashboard (PR-043).
  Optional dashed second line: a comparison period (compareRange), or a related series named by compareNoun,
  like errors next to requests. Pointer or arrow keys pick a point; its values show above the chart.
*/
export function TrendChart({
  labels,
  current,
  compare,
  currentRange,
  compareRange,
  compareNoun,
  label,
  format = formatNumber,
  tickFormat = format,
  pointName = "day",
}) {
  const [active, setActive] = useState(null);
  const top = niceMax(Math.max(...current, ...(compare ?? []), 1));
  const ticks = [1, 2 / 3, 1 / 3, 0].map((tick) => Math.round(top * tick));
  const line = toPoints(current, top);
  const labelEvery = Math.max(1, Math.ceil(labels.length / 5));
  const position = (index) => (labels.length === 1 ? 50 : (index / (labels.length - 1)) * 100);

  function pick(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    setActive(Math.round(share * (labels.length - 1)));
  }

  function onKeyDown(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const last = labels.length - 1;
    const now = active ?? last;
    if (event.key === "Home") setActive(0);
    else if (event.key === "End") setActive(last);
    else setActive(Math.min(Math.max(now + (event.key === "ArrowRight" ? 1 : -1), 0), last));
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live="polite">
        <span className="text-2xl font-semibold tabular-nums">
          {format(active == null ? current.reduce((sum, value) => sum + value, 0) : current[active])}
        </span>
        <span className="text-sm text-muted">
          {active == null
            ? compare &&
              (compareNoun
                ? `${format(compare.reduce((sum, value) => sum + value, 0))} ${compareNoun}`
                : `vs ${format(compare.reduce((sum, value) => sum + value, 0))} in ${compareRange}`)
            : `${labels[active]}${compare ? ` · ${format(compare[active])} ${compareNoun ?? "in comparison"}` : ""}`}
        </span>
      </p>

      <div className="flex gap-3">
        <div className="flex h-56 w-10 shrink-0 flex-col justify-between pb-6 text-right text-xs text-muted tabular-nums">
          {ticks.map((tick, index) => (
            <span key={index} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
              {tickFormat(tick)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div
            role="img"
            tabIndex={0}
            aria-label={`${label}. Use the arrow keys to read each ${pointName}.`}
            onMouseMove={pick}
            onMouseLeave={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            className="relative h-50 rounded-sm"
          >
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              {[0, 1, 2, 3].map((row) => (
                <line
                  key={row}
                  x1="0"
                  x2="1000"
                  y1={(row * 200) / 3}
                  y2={(row * 200) / 3}
                  className="stroke-line"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {compare && (
                <polyline
                  points={toPoints(compare, top).join(" ")}
                  fill="none"
                  className="stroke-muted"
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              <polygon points={`0,200 ${line.join(" ")} 1000,200`} className="fill-chart-1" opacity="0.14" />
              <polyline
                points={line.join(" ")}
                fill="none"
                className="stroke-chart-1"
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {active != null && (
              <span
                className="pointer-events-none absolute inset-y-0 w-px bg-line-strong"
                style={{ left: `${position(active)}%` }}
                aria-hidden="true"
              />
            )}
          </div>
          <div className="relative mt-2 h-4 text-xs text-muted" aria-hidden="true">
            {labels.map((text, index) =>
              index % labelEvery === 0 || index === labels.length - 1 ? (
                <span
                  key={index}
                  className="absolute whitespace-nowrap first:translate-x-0"
                  style={{
                    left: `${position(index)}%`,
                    transform:
                      index === 0 ? "none" : index === labels.length - 1 ? "translateX(-100%)" : "translateX(-50%)",
                  }}
                >
                  {text}
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded-full bg-chart-1" aria-hidden="true" />
            {currentRange}
          </span>
          {compare && (
            <span className="flex items-center gap-2">
              <span className="w-4 border-t-2 border-dashed border-muted" aria-hidden="true" />
              {compareRange}
            </span>
          )}
        </div>
        <span className="text-muted">Point at a {pointName} to read it</span>
      </div>
    </div>
  );
}
