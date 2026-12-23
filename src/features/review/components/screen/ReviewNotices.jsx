import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { Alert } from "../../../../components/ui/Alert";
import { Button } from "../../../../components/ui/Button";
import { memberName } from "../../../../lib/demoData";
import { formatDateTime } from "../../../../lib/formatters";

const DONE = {
  approved: "Verification approved",
  rejected: "Verification rejected",
  resubmission: "Resubmission requested",
};

// The outcome of this visit, a save that was refused, and who else is working on the case.
export function ReviewNotices({ record, inReview, done, conflict, onReload, someoneElse }) {
  return (
    <>
      {done && (
        <Alert
          tone="success"
          title={DONE[done]}
          action={
            <Link to="/review" className="text-sm font-semibold text-brand-fg hover:underline">
              Back to the review queue
            </Link>
          }
        >
          The session status and review history are updated.
        </Alert>
      )}
      {!done && !inReview && (
        <Alert tone="info" title="This record isn't waiting for review">
          It's {record.status === "resubmission" ? "waiting for the customer to resubmit" : "already decided"}. The
          evidence and history stay available below.
        </Alert>
      )}
      {conflict && (
        <Alert
          tone="warning"
          title="Updated by another reviewer"
          action={
            <Button size="sm" variant="outline" onClick={onReload}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Load the latest version
            </Button>
          }
        >
          {conflict} changed this record after you opened it, so nothing was saved. Check what changed, then decide
          again.
        </Alert>
      )}
      {inReview && someoneElse && !done && (
        <Alert tone="info" title={`Assigned to ${someoneElse}`}>
          They may have it open. If they save first, you'll be asked to reload before your decision is saved.
        </Alert>
      )}
      {inReview && record.escalation && (
        <Alert tone="warning" title={`Escalated to ${memberName(record.escalation.to)}`}>
          {memberName(record.escalation.by)} on {formatDateTime(record.escalation.at)}: {record.escalation.note}
        </Alert>
      )}
    </>
  );
}
