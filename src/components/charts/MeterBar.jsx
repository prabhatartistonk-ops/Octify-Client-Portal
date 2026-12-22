import { cn } from "../../lib/utils";

/*
  The portal's usage and progress bar, in the same style as the chart bars. Turns amber from warnAt and red from
  dangerAt (shares from 0 to 1); leave them out for plain progress.
*/
export function MeterBar({ value, max, label, warnAt, dangerAt, className }) {
  const share = max ? Math.min(1, Math.max(0, value / max)) : 0;
  const tone =
    dangerAt != null && share >= dangerAt
      ? "bg-danger"
      : warnAt != null && share >= warnAt
        ? "bg-warning"
        : "bg-chart-1";
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2 overflow-hidden rounded-full bg-chart-track", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone)}
        style={{ width: `${share * 100}%` }}
      />
    </div>
  );
}
