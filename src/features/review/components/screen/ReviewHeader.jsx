import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, UserPlus } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { buttonClasses } from "../../../../components/ui/buttonClasses";
import { workspaceName } from "../../../../lib/demoData";
import { RiskBadge, SessionStatusBadge } from "../../../verifications/components/StatusBadges";
import { workflowName } from "../../../workflows/stores/useWorkflowsStore";
import { waitingFor } from "../../utils/queue";
import { PriorityBadge, ReviewStatusBadge } from "../ReviewBadges";

export function ReviewHeader({ record, info, inReview, canAssign, onAssign }) {
  const { priority, status, submittedAt } = info;
  return (
    <div>
      <Link
        to="/review"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Review queue
      </Link>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-2xl font-semibold tracking-tight">{record.id}</h1>
            <SessionStatusBadge status={record.status} />
            <RiskBadge level={record.risk} />
            {inReview && <PriorityBadge priority={priority} long />}
          </div>
          <p className="mt-1 text-muted">
            {record.ref ?? "No reference"} · {workflowName(record.workflow)} v{record.workflowVersion} ·{" "}
            {workspaceName(record.workspace)} · submitted {waitingFor(submittedAt)} ago
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {inReview && <ReviewStatusBadge status={status} />}
          {inReview && canAssign && (
            <Button variant="outline" onClick={onAssign}>
              <UserPlus className="size-4" aria-hidden="true" />
              {record.reviewer ? "Reassign" : "Assign"}
            </Button>
          )}
          <Link to={`/verifications/users/${record.id}`} className={buttonClasses({ variant: "outline" })}>
            Open verification
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
