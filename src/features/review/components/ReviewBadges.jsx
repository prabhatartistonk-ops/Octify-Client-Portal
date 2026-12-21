import { Badge } from "../../../components/ui/Badge";
import { PRIORITIES, REVIEW_STATUSES } from "../data/reviewConfig";

export function PriorityBadge({ priority, long = false }) {
  return <Badge tone={PRIORITIES[priority]?.tone}>{long ? `${priority} priority` : priority}</Badge>;
}

export function ReviewStatusBadge({ status }) {
  const config = REVIEW_STATUSES[status];
  return (
    <Badge tone={config?.tone} dot>
      {config?.label ?? status}
    </Badge>
  );
}
