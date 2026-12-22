import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/utils";

/*
  The portal's number tile, first used for Dashboard KPIs (PR-042). detail is a short visible line under the value.
  change: fraction vs the comparison period (0.12 = +12%). goodWhen says which direction is good,
  so "average time up" shows in danger colours, not success.
*/
export function KpiTile({ label, value, hint, detail, change, goodWhen = "up" }) {
  const hasChange = typeof change === "number" && Number.isFinite(change);
  const flat = hasChange && Math.abs(change) < 0.0005;
  const up = hasChange && change >= 0;
  const good = hasChange && (goodWhen === "up" ? up : !up);
  const ToneIcon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="rounded-xl border border-line bg-background px-5 py-4" title={hint}>
      <p className="truncate text-sm text-ink-soft">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-2xl leading-tight font-semibold tracking-tight text-ink tabular-nums">{value}</span>
        {hasChange && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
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
      {detail && <p className="mt-0.5 text-xs text-muted">{detail}</p>}
      {hint && <p className="sr-only">{hint}</p>}
    </div>
  );
}
