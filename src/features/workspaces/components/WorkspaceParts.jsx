import { Badge } from "../../../components/ui/Badge";
import { WORKSPACE_STATUSES } from "../data/workspacesConfig";
import { MeterBar } from "../../../components/charts/MeterBar";

export function WorkspaceStatus({ status }) {
  return (
    <Badge tone={WORKSPACE_STATUSES[status]} dot>
      {status}
    </Badge>
  );
}

// "1,184 of 2,000" with a bar; turns amber at 80% and red at the limit.
export function UsageBar({ label, used, limit, format = (value) => value.toLocaleString() }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="text-ink tabular-nums">
          {format(used)}
          <span className="text-muted"> {limit ? `of ${format(limit)}` : "· no limit"}</span>
        </span>
      </div>
      {limit ? (
        <MeterBar className="mt-1.5" label={label} value={used} max={limit} warnAt={0.8} dangerAt={1} />
      ) : (
        <div className="mt-1.5 h-2 rounded-full bg-chart-track" aria-hidden="true" />
      )}
    </div>
  );
}
