import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";

function Sparkline({ values, className }) {
  if (!values?.length) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 100 : (index / (values.length - 1)) * 100;
      const y = 28 - ((value - min) / span) * 24;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={cn("h-8 w-24", className)} aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/*
  KPI tile (PR-042).
  change: fraction vs the previous period (0.12 = +12%). goodWhen says which direction is good,
  so "pending reviews up" shows in warning colours, not success.
*/
export function KpiTile({ icon: Icon, label, value, hint, change, goodWhen = "up", trend, tone = "brand" }) {
  const hasChange = typeof change === "number" && Number.isFinite(change);
  const flat = hasChange && Math.abs(change) < 0.0005;
  const up = hasChange && change >= 0;
  const good = hasChange && (goodWhen === "up" ? up : !up);
  const ToneIcon = up ? ArrowUpRight : ArrowDownRight;
  const toneText = {
    brand: "text-brand-fg",
    success: "text-success",
    warning: "text-warning",
    info: "text-info",
  }[tone];
  const toneBox = {
    brand: "bg-brand-soft text-brand-fg",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    info: "bg-info-soft text-info",
  }[tone];
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-ink-soft">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", toneBox)}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate">{label}</span>
        </span>
        {hasChange && (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
              flat
                ? "bg-surface-muted text-muted"
                : good
                  ? "bg-success-soft text-success"
                  : "bg-danger-soft text-danger",
            )}
          >
            {!flat && <ToneIcon className="size-3.5" aria-hidden="true" />}
            <span className="sr-only">{flat ? "No change" : up ? "Up" : "Down"}</span>
            {flat ? "0%" : `${Math.abs(change * 100).toFixed(1)}%`}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{value}</span>
        <Sparkline values={trend} className={toneText} />
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
