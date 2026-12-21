import { Badge } from "../../../components/ui/Badge";
import { WORKFLOW_STATUSES } from "../data/workflowsConfig";

export function WorkflowStatusBadge({ status }) {
  return (
    <Badge tone={WORKFLOW_STATUSES[status]?.tone} dot>
      {status}
    </Badge>
  );
}
