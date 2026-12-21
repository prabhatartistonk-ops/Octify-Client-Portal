import { useState } from "react";
import { Download, Trash2, UserPlus, X } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_TEAM, memberName } from "../../../lib/demoData";
import { formatNumber } from "../../../lib/formatters";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { assignCheck, deleteCheck, splitEligible } from "../utils/bulk";
import { SessionStatusBadge } from "./StatusBadges";

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

// Bar shown above the table while rows are selected.
export function BulkBar({ count, allOnPage, onToggleAll, access, onAction, onClear }) {
  const actions = [
    access.canAssign && { id: "assign", label: "Assign", icon: UserPlus },
    access.canExport && { id: "export", label: "Export", icon: Download },
    access.canRequestDeletion && { id: "delete", label: "Delete", icon: Trash2 },
  ].filter(Boolean);
  return (
    <div
      role="toolbar"
      aria-label="Actions for selected sessions"
      className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-line bg-brand-soft/60 px-3 py-2 sm:px-4"
    >
      <label className="mr-2 flex items-center gap-3 pl-1 text-sm font-semibold">
        <input
          type="checkbox"
          checked={allOnPage}
          onChange={onToggleAll}
          aria-label="Select all on this page"
          className="size-4 accent-brand"
        />
        {formatNumber(count)} selected
      </label>
      {actions.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onAction(id)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink hover:bg-surface/60"
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
      {actions.length === 0 && <span className="text-sm text-muted">Your role has no bulk actions.</span>}
      <button
        type="button"
        onClick={onClear}
        className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm text-ink-soft hover:text-ink"
      >
        <X className="size-4" aria-hidden="true" />
        Clear selection
      </button>
    </div>
  );
}

// Which selected sessions the action changes, and which it skips and why.
function Eligibility({ split, verb }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
        <span>
          <span className="font-semibold text-ink">{formatNumber(split.eligible.length)}</span> {verb}
          {split.skipped.length > 0 && (
            <>
              {" · "}
              <span className="font-semibold text-warning">{formatNumber(split.skipped.length)}</span> skipped
            </>
          )}
        </span>
        {split.skipped.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="text-sm font-semibold text-brand-fg hover:underline"
          >
            {open ? "Hide skipped" : "Why skipped?"}
          </button>
        )}
      </div>
      {open && (
        <ul className="max-h-48 divide-y divide-line overflow-y-auto border-t border-line">
          {split.skipped.map(({ record, reason }) => (
            <li key={record.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <span className="font-mono text-xs text-ink">{record.id}</span>
              <span className="min-w-0 truncate text-muted">{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Done({ title, children }) {
  return (
    <Alert tone="success" title={title}>
      {children}
    </Alert>
  );
}

function useRunner() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  async function run(action, summary) {
    setBusy(true);
    await wait();
    action();
    setBusy(false);
    setDone(summary);
  }
  return { busy, done, run };
}

// Assign Manual Review cases to a reviewer.
export function AssignModal({ records, onClose, onDone }) {
  const assignSessions = useVerificationsStore((state) => state.assignSessions);
  const reviewers = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
  const [memberId, setMemberId] = useState("");
  const [error, setError] = useState("");
  const { busy, done, run } = useRunner();
  const split = splitEligible(records, assignCheck);

  function confirm() {
    if (!memberId) return setError("Choose who gets these cases.");
    run(
      () =>
        assignSessions(
          split.eligible.map((record) => record.id),
          memberId,
        ),
      `${formatNumber(split.eligible.length)} ${split.eligible.length === 1 ? "case" : "cases"} assigned to ${memberName(memberId)}.`,
    );
  }

  return (
    <Modal
      title="Assign reviewer"
      description={`${formatNumber(records.length)} selected`}
      onClose={() => !busy && (done ? onDone() : onClose())}
      footer={
        done ? (
          <Button onClick={onDone}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button loading={busy} disabled={!split.eligible.length} onClick={confirm}>
              Assign {formatNumber(split.eligible.length)}
            </Button>
          </>
        )
      }
    >
      {done ? (
        <Done title="Assigned">{done} They'll get a review assignment notification.</Done>
      ) : (
        <div className="flex flex-col gap-4">
          <Select
            label="Reviewer"
            name="assignee"
            placeholder="Choose a team member"
            options={reviewers.map((member) => ({ value: member.id, label: member.name, description: member.role }))}
            value={memberId}
            onChange={(value) => {
              setMemberId(value);
              setError("");
            }}
            error={error}
            required
          />
          <Eligibility split={split} verb="will be assigned" />
          {split.eligible.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {split.eligible.slice(0, 8).map((record) => (
                <li
                  key={record.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-0.5 text-xs"
                >
                  <span className="font-mono">{record.id}</span>
                  <SessionStatusBadge status={record.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Modal>
  );
}

// Request deletion (PR-279 to PR-286): needs a second approver, and records under retention rules stay.
export function DeleteModal({ records, onClose, onDone }) {
  const requestDeletion = useVerificationsStore((state) => state.requestDeletion);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { busy, done, run } = useRunner();
  const split = splitEligible(records, deleteCheck);

  function confirm() {
    if (!reason.trim()) return setError("Add a reason for the deletion request.");
    run(
      () =>
        requestDeletion(
          split.eligible.map((record) => record.id),
          reason.trim(),
        ),
      `Deletion requested for ${formatNumber(split.eligible.length)} ${split.eligible.length === 1 ? "session" : "sessions"}.`,
    );
  }

  return (
    <Modal
      title="Delete verification data"
      description={`${formatNumber(records.length)} selected`}
      onClose={() => !busy && (done ? onDone() : onClose())}
      footer={
        done ? (
          <Button onClick={onDone}>Done</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} disabled={!split.eligible.length} onClick={confirm}>
              Request deletion
            </Button>
          </>
        )
      }
    >
      {done ? (
        <Done title="Sent for approval">
          {done} Another Admin must approve it. Data your retention rules or the law require is kept until that period
          ends.
        </Done>
      ) : (
        <div className="flex flex-col gap-4">
          <Alert tone="warning">
            Deleted data can't be recovered. Each request needs approval from a second Admin and is recorded in the
            audit log.
          </Alert>
          <Eligibility split={split} verb="can be deleted" />
          <Textarea
            label="Reason"
            name="deleteReason"
            rows={3}
            maxLength={300}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError("");
            }}
            error={error}
            required
          />
        </div>
      )}
    </Modal>
  );
}

export function BulkDialog({ action, records, onClose, onDone }) {
  if (action === "assign") return <AssignModal records={records} onClose={onClose} onDone={onDone} />;
  if (action === "delete") return <DeleteModal records={records} onClose={onClose} onDone={onDone} />;
  return null;
}
