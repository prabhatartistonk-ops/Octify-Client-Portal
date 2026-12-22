import { useState } from "react";
import { Check, Clock, LoaderCircle, UserCheck, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/Textarea";
import { memberName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CONNECTION_TESTS } from "../data/storageConfig";
import { useStorageContext } from "../hooks/useStorageContext";
import { useStorageStore } from "../stores/useStorageStore";

/*
  Storage changes waiting for a second person (maker-checker, PR-040). The requester can't approve their own.
*/
export function PendingChanges({ area }) {
  const { userId, canManage } = useStorageContext();
  const all = useStorageStore((state) => state.pending);
  const pending = all.filter((item) => item.status === "Waiting" && (!area || item.area === area));
  const approveChange = useStorageStore((state) => state.approveChange);
  const rejectChange = useStorageStore((state) => state.rejectChange);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  if (!pending.length) return null;
  return (
    <section
      className="rounded-2xl border border-warning/30 bg-warning-soft/40 p-4"
      aria-label="Changes waiting for approval"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <UserCheck className="size-4 text-warning" aria-hidden="true" />
        {pending.length} {pending.length === 1 ? "change is" : "changes are"} waiting for a second approval
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {pending.map((item) => {
          const own = item.requestedBy === userId;
          return (
            <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface px-3.5 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{item.summary}</p>
                <p className="text-xs text-muted">
                  Asked by {memberName(item.requestedBy) ?? "your team"} · {formatDateTime(item.requestedAt)}
                </p>
              </div>
              {canManage && !own ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setRejecting(item)}>
                    Reject
                  </Button>
                  <Button size="sm" onClick={() => approveChange(item.id, userId)}>
                    Approve
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-muted">
                  {own ? "Another person with storage access must approve it" : "Waiting for approval"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {rejecting && (
          <Modal
            title="Reject this change?"
            description={rejecting.summary}
            size="sm"
            onClose={() => setRejecting(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setRejecting(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  disabled={reason.trim().length < 5}
                  onClick={() => {
                    rejectChange(rejecting.id, userId, reason.trim());
                    setRejecting(null);
                    setReason("");
                  }}
                >
                  Reject
                </Button>
              </>
            }
          >
            <Textarea
              label="Reason"
              rows={2}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              hint="The requester sees it."
              required
            />
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}

// The six checks before a connection goes live (PR-270). results: { [id]: "pass" | "fail" | "running" | undefined }
export function ConnectionChecks({ results, failText }) {
  return (
    <ul className="flex flex-col gap-2" aria-live="polite">
      {CONNECTION_TESTS.map((test) => {
        const result = results[test.id];
        return (
          <li key={test.id} className="flex items-center gap-3 text-sm">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full",
                result === "pass" && "bg-success-soft text-success",
                result === "fail" && "bg-danger-soft text-danger",
                (!result || result === "running") && "bg-surface-muted text-muted",
              )}
            >
              {result === "pass" ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : result === "fail" ? (
                <X className="size-3.5" aria-hidden="true" />
              ) : result === "running" ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Clock className="size-3.5" aria-hidden="true" />
              )}
            </span>
            <span className={result === "fail" ? "text-danger" : "text-ink"}>{test.label}</span>
            {result === "fail" && failText && <span className="text-xs text-danger">{failText}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function HealthBadge({ failing }) {
  return failing ? (
    <Badge tone="danger" dot>
      Failing
    </Badge>
  ) : (
    <Badge tone="success" dot>
      Healthy
    </Badge>
  );
}
