import { Badge } from "../../../components/ui/Badge";
import { KYB_CHECKS, KYB_STATUSES } from "../data/businessConfig";

export function KybStatusBadge({ status }) {
  const config = KYB_STATUSES[status];
  return (
    <Badge tone={config?.tone} dot>
      {config?.label ?? status}
    </Badge>
  );
}

export function KybCheckBadge({ result }) {
  return <Badge tone={KYB_CHECKS[result] ?? "neutral"}>{result}</Badge>;
}
