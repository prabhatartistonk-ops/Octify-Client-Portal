import { Alert } from "../../../../components/ui/Alert";
import { memberName } from "../../../../lib/demoData";
import { formatDateTime } from "../../../../lib/formatters";
import { SESSION_STATUSES } from "../../data/verificationsConfig";

// A pending deletion, or a session that no longer accepts submissions.
export function SessionNotices({ record, canCreate }) {
  const status = SESSION_STATUSES[record.status];
  return (
    <>
      {record.deletion && (
        <Alert tone="warning" title="Deletion requested" className="mb-6">
          Requested by {memberName(record.deletion.requestedBy)} on {formatDateTime(record.deletion.requestedAt)}:{" "}
          {record.deletion.reason}. Waiting for a second Admin to approve.
        </Alert>
      )}
      {["expired", "cancelled", "abandoned"].includes(record.status) && (
        <Alert tone="info" title={`This session is ${status.label.toLowerCase()}`} className="mb-6">
          It accepts no new submissions.
          {record.cancelReason && ` Reason: ${record.cancelReason}.`}
          {canCreate && " Use Re-verify to start a new session for this customer."}
        </Alert>
      )}
    </>
  );
}
