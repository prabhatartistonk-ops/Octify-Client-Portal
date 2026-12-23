import { Link } from "react-router-dom";
import { Alert } from "../../../../components/ui/Alert";
import { formatDateTime } from "../../../../lib/formatters";

// Why approval is blocked, what is being waited for, the decision, and links to earlier or later cases.
export function CaseNotices({ item, basePath, open, canDecide, later }) {
  return (
    <>
      {canDecide && open.length > 0 && (
        <Alert tone="warning" title={`Approval blocked: ${open.length} open ${open.length === 1 ? "item" : "items"}`}>
          <span id="approve-blocked">
            Every required ownership and authority check must be complete, even when a representative passed their
            identity check.
          </span>
        </Alert>
      )}
      {item.status === "information" && item.request && (
        <Alert tone="info" title="Waiting for the representative">
          {item.request.by} asked on {formatDateTime(item.request.at)} for: {item.request.items.join("; ")}.
        </Alert>
      )}
      {item.status === "cancelled" && (
        <Alert tone="info" title="This verification was cancelled">
          {item.cancelReason ? `Reason: ${item.cancelReason}. ` : ""}The link no longer works.
        </Alert>
      )}
      {item.decision && (
        <Alert
          tone={item.decision.status === "approved" ? "success" : "danger"}
          title={`${item.decision.status === "approved" ? "Approved" : "Rejected"} by ${item.decision.by}`}
        >
          {item.decision.reason}
          {item.decision.note && `. ${item.decision.note}`} · {formatDateTime(item.decision.at)}
        </Alert>
      )}

      {(item.previousCaseId || later.length > 0) && (
        <p className="text-sm text-ink-soft">
          {item.previousCaseId && (
            <>
              Re-verification of{" "}
              <Link to={`${basePath}/${item.previousCaseId}`} className="font-mono text-brand-fg hover:underline">
                {item.previousCaseId}
              </Link>
              .{" "}
            </>
          )}
          {later.map((entry) => (
            <span key={entry.id}>
              Verified again in{" "}
              <Link to={`${basePath}/${entry.id}`} className="font-mono text-brand-fg hover:underline">
                {entry.id}
              </Link>
              .{" "}
            </span>
          ))}
        </p>
      )}
    </>
  );
}
