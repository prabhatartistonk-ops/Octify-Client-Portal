import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_TEAM, DEMO_USER, memberName } from "../../../lib/demoData";
import { KYB_REASONS } from "../data/businessConfig";
import { useBusinessStore } from "../stores/useBusinessStore";

const toOptions = (list) => list.map((value) => ({ value, label: value }));

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

function useRun(onDone) {
  const [busy, setBusy] = useState(false);
  async function run(action) {
    setBusy(true);
    await wait();
    action();
    setBusy(false);
    onDone();
  }
  return { busy, run };
}

function Footer({ busy, onClose, label, variant, onConfirm }) {
  return (
    <>
      <Button variant="outline" onClick={onClose} disabled={busy}>
        Cancel
      </Button>
      <Button variant={variant} loading={busy} onClick={onConfirm}>
        {label}
      </Button>
    </>
  );
}

// Ask the representative for what's missing, where the workflow allows a correction (PR-451).
export function RequestInfoModal({ item, open, onClose }) {
  const update = useBusinessStore((state) => state.update);
  const [chosen, setChosen] = useState(open.map((entry) => entry.text));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { busy, run } = useRun(onClose);

  function confirm() {
    if (!chosen.length) return setError("Choose at least one item.");
    if (!message.trim()) return setError("Write a message for the representative.");
    const request = { at: new Date().toISOString(), by: DEMO_USER.name, items: chosen, message: message.trim() };
    run(() =>
      update(
        item.id,
        { status: "information", request },
        { action: "Requested more information", note: chosen.join("; ") },
      ),
    );
  }

  return (
    <Modal
      title="Request more information"
      description={item.business}
      size="lg"
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Send request" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="text-sm font-medium text-ink">What's missing</legend>
          <div className="mt-2 flex flex-col gap-2">
            {open.map((entry) => (
              <Checkbox
                key={entry.text}
                name={entry.text}
                checked={chosen.includes(entry.text)}
                onChange={(event) => {
                  setError("");
                  setChosen((list) =>
                    event.target.checked ? [...list, entry.text] : list.filter((text) => text !== entry.text),
                  );
                }}
                label={
                  <span>
                    {entry.text}
                    <span className="block text-xs text-muted">{entry.area}</span>
                  </span>
                }
              />
            ))}
          </div>
        </fieldset>
        <Textarea
          label="Message to the representative"
          name="message"
          rows={3}
          maxLength={500}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setError("");
          }}
          hint="They see this with the list of missing items."
          required
        />
        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Modal>
  );
}

// Approve or reject the business. Approval is blocked while required items are open (PR-452).
export function KybDecisionModal({ kind, item, blockers, onClose }) {
  const update = useBusinessStore((state) => state.update);
  const [category, setCategory] = useState("");
  const [explanation, setExplanation] = useState("");
  const [errors, setErrors] = useState({});
  const { busy, run } = useRun(onClose);
  const approve = kind === "approved";

  function confirm() {
    const found = {};
    if (!category) found.category = "Choose a reason category.";
    if (!explanation.trim()) found.explanation = "Explain the decision.";
    setErrors(found);
    if (Object.keys(found).length || (approve && blockers.length)) return;
    const decision = {
      status: kind,
      by: DEMO_USER.name,
      at: new Date().toISOString(),
      reason: category,
      note: explanation.trim(),
    };
    run(() =>
      update(
        item.id,
        { status: kind, decision },
        { action: approve ? "Approved" : "Rejected", note: `${category}. ${explanation.trim()}` },
      ),
    );
  }

  return (
    <Modal
      title={approve ? "Approve business" : "Reject business"}
      description={item.business}
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label={approve ? "Approve" : "Reject"}
          variant={approve ? undefined : "danger"}
          onConfirm={confirm}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Reason category"
          name="category"
          placeholder="Choose a reason"
          options={toOptions(KYB_REASONS[kind])}
          value={category}
          onChange={(value) => {
            setCategory(value);
            setErrors({});
          }}
          error={errors.category}
          required
        />
        <Textarea
          label="Explanation"
          name="explanation"
          rows={3}
          maxLength={500}
          value={explanation}
          onChange={(event) => {
            setExplanation(event.target.value);
            setErrors({});
          }}
          error={errors.explanation}
          required
        />
        <p className="text-xs text-muted">
          This decides the business you're onboarding. Your own company's Production approval doesn't change.
        </p>
      </div>
    </Modal>
  );
}

// Record how a discrepancy was resolved, by whom and with what evidence (TSAD, PR-452).
export function ResolveModal({ item, discrepancy, onClose }) {
  const update = useBusinessStore((state) => state.update);
  const [evidence, setEvidence] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const { busy, run } = useRun(onClose);

  function confirm() {
    const found = {};
    if (!evidence) found.evidence = "Choose the evidence you used.";
    if (!note.trim()) found.note = "Describe how it was resolved.";
    setErrors(found);
    if (Object.keys(found).length) return;
    const resolved = { by: DEMO_USER.name, at: new Date().toISOString(), note: note.trim(), evidence };
    const discrepancies = item.discrepancies.map((entry) =>
      entry.id === discrepancy.id ? { ...entry, resolved } : entry,
    );
    run(() => update(item.id, { discrepancies }, { action: "Resolved a discrepancy", note: discrepancy.issue }));
  }

  return (
    <Modal
      title="Resolve discrepancy"
      description={discrepancy.issue}
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Mark resolved" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Evidence used"
          name="evidence"
          placeholder="Choose a document"
          options={toOptions([...new Set(item.documents.map((doc) => doc.name)), "Official register search"])}
          value={evidence}
          onChange={(value) => {
            setEvidence(value);
            setErrors({});
          }}
          error={errors.evidence}
          required
        />
        <Textarea
          label="Resolution"
          name="resolution"
          rows={3}
          maxLength={500}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setErrors({});
          }}
          error={errors.note}
          required
        />
      </div>
    </Modal>
  );
}

export function KybAssignModal({ item, onClose }) {
  const update = useBusinessStore((state) => state.update);
  const reviewers = DEMO_TEAM.filter((member) => ["Admin", "Manager", "Reviewer"].includes(member.role));
  const [memberId, setMemberId] = useState(item.reviewer ?? "");
  const [error, setError] = useState("");
  const { busy, run } = useRun(onClose);
  return (
    <Modal
      title={item.reviewer ? "Reassign case" : "Assign case"}
      description={item.business}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label="Assign"
          onConfirm={() =>
            memberId
              ? run(() =>
                  update(item.id, { reviewer: memberId }, { action: "Assigned", note: `To ${memberName(memberId)}` }),
                )
              : setError("Choose a team member.")
          }
        />
      }
    >
      <Select
        label="Reviewer"
        name="kybReviewer"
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
    </Modal>
  );
}

// Cancel a case the business hasn't submitted yet (PR-067). The link stops working; the reason is recorded.
export function CancelCaseModal({ item, onClose }) {
  const update = useBusinessStore((state) => state.update);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { busy, run } = useRun(onClose);
  return (
    <Modal
      title="Cancel this business verification?"
      description={item.id}
      size="sm"
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label="Cancel verification"
          variant="danger"
          onConfirm={() =>
            reason.trim()
              ? run(() =>
                  update(
                    item.id,
                    { status: "cancelled", cancelReason: reason.trim() },
                    { action: "Cancelled", note: reason.trim() },
                  ),
                )
              : setError("Add a reason. It's saved with the case.")
          }
        />
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm text-ink-soft">The link stops working at once. This can't be undone.</p>
        <Textarea
          label="Reason"
          name="cancelReason"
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
    </Modal>
  );
}
