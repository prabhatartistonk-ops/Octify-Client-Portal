import { Badge } from "../../../components/ui/Badge";
import { CHECK_STATUSES, RISK_LEVELS, SESSION_STATUSES } from "../data/verificationsConfig";

export function SessionStatusBadge({ status }) {
  const config = SESSION_STATUSES[status];
  return (
    <Badge tone={config?.tone ?? "neutral"} dot>
      {config?.label ?? status}
    </Badge>
  );
}

export function RiskBadge({ level }) {
  const config = RISK_LEVELS[level] ?? RISK_LEVELS.Unknown;
  return <Badge tone={config.tone}>{config.label}</Badge>;
}

export function CheckStatusBadge({ status }) {
  return <Badge tone={CHECK_STATUSES[status] ?? "neutral"}>{status}</Badge>;
}
