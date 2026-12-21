import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_TEAM, DEMO_USER } from "../../../lib/demoData";
import { SERVICES } from "../../verifications/data/verificationsConfig";
import {
  DEPENDENT_STEPS,
  REASON_CATEGORIES,
  RESUBMIT_EXPIRY,
  RESUBMIT_STEPS, 
  WORKFLOW_ATTEMPTS,
  toOptions,
} from "../data/reviewConfig";

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

function useSubmit(onSubmit) {
  const [busy, setBusy] = useState(false);
  async function submit(payload) {
    setBusy(true);
    await wait();
    setBusy(false);
    onSubmit(payload);
  }
  return { busy, submit };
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

function ReasonFields({ kind, values, errors, onChange, explanationLabel = "Explanation" }) {
  return (
    <>
      <Select
        label="Reason category"
        name="category"
        placeholder="Choose a reason"
        options={toOptions(REASON_CATEGORIES[kind])}
        value={values.category}
        onChange={(category) => onChange({ category })}
        error={errors.category}
        required
      />
      <Textarea
        label={explanationLabel}
        name="explanation"
        rows={3}
        maxLength={500} 
        value={values.explanation}
        onChange={(event) => onChange({ explanation: event.target.value })}
        error={errors.explanation}
        required
      />
      <Textarea
        label="Internal note"
        name="internalNote"
        rows={2}
        maxLength={500}
        value={values.note}
        onChange={(event) => onChange({ note: event.target.value })}
        hint="Optional. Only your team sees it."
      />
    </>
  );
}

function useReasonForm(extra = {}) {
  const [values, setValues] = useState({ category: "", explanation: "", note: "", ...extra });
  const [errors, setErrors] = useState({});
  const change = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors({});
  };
  function validate(more = {}) {
    const found = { ...more };
    if (!values.category) found.category = "Choose a reason category.";
    if (!values.explanation.trim()) found.explanation = "Explain the decision.";
    setErrors(found);
    return Object.keys(found).length === 0;
  }
  return { values, errors, change, validate };
}

// Approve or reject a Manual Review case (PR-207, PR-208).
export function DecisionModal({ kind, record, onClose, onSubmit }) {
  const form = useReasonForm();
  const { busy, submit } = useSubmit(onSubmit);
  const approve = kind === "approved";
  return (
    <Modal
      title={approve ? "Approve verification" : "Reject verification"}
      description={record.id}
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label={approve ? "Approve" : "Reject"}
          variant={approve ? undefined : "danger"}
          onConfirm={() =>
            form.validate() &&
            submit({
              decision: approve ? "Approved" : "Rejected",
              note: `${form.values.category}. ${form.values.explanation.trim()}`,
              internalNote: form.values.note.trim(),
            })
          }
        />
      }
    >
      <div className="flex flex-col gap-4">
        <ReasonFields kind={kind} values={form.values} errors={form.errors} onChange={form.change} />
        <p className="text-xs text-muted">
          The session becomes {approve ? "Approved" : "Rejected"}. This can't be undone, and it's saved to the review
          history.
        </p>
      </div>
    </Modal>
  );
}

// Ask the customer to send selected steps again (PR-213 to PR-215).
export function ResubmitModal({ record, workflow, onClose, onSubmit }) {
  const form = useReasonForm({ instructions: "", expiry: "72" });
  const { busy, submit } = useSubmit(onSubmit);
  const available = workflow.steps.filter((step) => RESUBMIT_STEPS.includes(step));
  const [chosen, setChosen] = useState([]);
  const [stepError, setStepError] = useState("");
  const required = new Set(
    chosen.flatMap((step) => (DEPENDENT_STEPS[step] ?? []).filter((dependent) => available.includes(dependent))),
  );
  const steps = available.filter((step) => chosen.includes(step) || required.has(step));
  const used = record.reviewFlag === "document" ? 2 : 1;
  const left = WORKFLOW_ATTEMPTS - used;

  function confirm() {
    const ok = form.validate(form.values.instructions.trim() ? {} : { instructions: "Tell the customer what to do." });
    if (!steps.length) setStepError("Choose at least one step.");
    if (!ok || !steps.length) return;
    const expiry = RESUBMIT_EXPIRY.find((item) => item.value === form.values.expiry).label;
    submit({
      decision: "Resubmission requested",
      note: `${form.values.category}. ${form.values.explanation.trim()}`,
      internalNote: form.values.note.trim(),
      resubmission: {
        steps,
        instructions: form.values.instructions.trim(),
        expiry,
        attemptsLeft: left,
      },
    });
  }

  return (
    <Modal
      title="Request resubmission"
      description={record.id}
      size="lg"
      onClose={() => !busy && onClose()}
      footer={<Footer busy={busy} onClose={onClose} label="Send request" onConfirm={confirm} />}
    >
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="text-sm font-medium text-ink">Steps to repeat</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {available.map((step) => (
              <Checkbox
                key={step}
                name={`step-${step}`}
                checked={steps.includes(step)}
                disabled={required.has(step) && !chosen.includes(step)}
                onChange={(event) => {
                  setStepError("");
                  setChosen((list) => (event.target.checked ? [...list, step] : list.filter((item) => item !== step)));
                }}
                label={
                  <span>
                    {SERVICES[step].label}
                    {required.has(step) && !chosen.includes(step) && (
                      <span className="block text-xs text-muted">Repeats with the new capture</span>
                    )}
                  </span>
                }
              />
            ))}
          </div>
          {stepError && <p className="mt-2 text-sm text-danger">{stepError}</p>}
          <p className="mt-2 text-xs text-muted">
            The customer repeats only these steps. Earlier submissions stay in the record.
          </p>
        </fieldset>
        <ReasonFields
          kind="resubmission"
          values={form.values}
          errors={form.errors}
          onChange={form.change}
          explanationLabel="Reason for your team"
        />
        <Textarea
          label="Instructions for the customer"
          name="instructions"
          rows={3}
          maxLength={300}
          value={form.values.instructions}
          onChange={(event) => form.change({ instructions: event.target.value })}
          error={form.errors.instructions}
          hint="Shown on the customer's verification screen."
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Request expires after"
            name="expiry"
            options={RESUBMIT_EXPIRY}
            value={form.values.expiry}
            onChange={(expiry) => form.change({ expiry })}
          />
          <div>
            <p className="text-sm font-medium text-ink">Attempts left</p>
            <p className="mt-2 text-sm text-ink-soft">
              {left} of {WORKFLOW_ATTEMPTS} (workflow limit)
            </p>
          </div>
        </div>
        {left <= 0 && (
          <Alert tone="warning">The customer has no attempts left under this workflow's retry limit.</Alert>
        )}
      </div>
    </Modal>
  );
}

// Send a case to someone with more authority or expertise (PR-210).
export function EscalateModal({ record, onClose, onSubmit }) {
  const form = useReasonForm({ to: "" });
  const { busy, submit } = useSubmit(onSubmit);
  const people = DEMO_TEAM.filter((member) => ["Admin", "Manager"].includes(member.role) && member.id !== DEMO_USER.id);
  return (
    <Modal
      title="Escalate verification"
      description={record.id}
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label="Escalate"
          onConfirm={() =>
            form.validate(form.values.to ? {} : { to: "Choose who should take it." }) &&
            submit({ to: form.values.to, note: `${form.values.category}. ${form.values.explanation.trim()}` })
          }
        />
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Escalate to"
          name="to"
          placeholder="Choose a person"
          options={people.map((member) => ({ value: member.id, label: member.name, description: member.role }))}
          value={form.values.to}
          onChange={(to) => form.change({ to })}
          error={form.errors.to}
          required
        />
        <Select
          label="Reason category"
          name="category"
          placeholder="Choose a reason"
          options={toOptions(REASON_CATEGORIES.escalated)}
          value={form.values.category}
          onChange={(category) => form.change({ category })}
          error={form.errors.category}
          required
        />
        <Textarea
          label="What they should look at"
          name="explanation"
          rows={3}
          maxLength={500}
          value={form.values.explanation}
          onChange={(event) => form.change({ explanation: event.target.value })}
          error={form.errors.explanation}
          required
        />
        <p className="text-xs text-muted">The case stays in Manual Review until a decision is made.</p>
      </div>
    </Modal>
  );
}

// Correct a misread OCR field. The original value is kept (PR-102).
export function CorrectFieldModal({ record, field, onClose, onSubmit }) {
  const form = useReasonForm({ value: field.corrected ?? field.value });
  const { busy, submit } = useSubmit(onSubmit);
  return (
    <Modal
      title={`Correct ${field.label.toLowerCase()}`}
      description={record.id}
      onClose={() => !busy && onClose()}
      footer={
        <Footer
          busy={busy}
          onClose={onClose}
          label="Save correction"
          onConfirm={() => {
            const value = form.values.value.trim();
            const more = !value
              ? { value: "Enter the corrected value." }
              : value === field.value
                ? { value: "This is the same as the extracted value." }
                : {};
            if (!form.validate(more)) return;
            submit({
              field: field.label,
              original: field.value,
              value,
              reason: `${form.values.category}. ${form.values.explanation.trim()}`,
            });
          }}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-surface-muted/50 px-4 py-3">
          <p className="text-xs text-muted">Extracted value · {field.confidence}% confidence</p>
          <p className="mt-0.5 text-sm text-ink">{field.value}</p>
        </div>
        <Input
          label="Corrected value"
          name="value"
          value={form.values.value}
          onChange={(event) => form.change({ value: event.target.value })}
          error={form.errors.value}
          required
        />
        <Select
          label="Reason category"
          name="category"
          placeholder="Choose a reason"
          options={toOptions(REASON_CATEGORIES.correction)}
          value={form.values.category}
          onChange={(category) => form.change({ category })}
          error={form.errors.category}
          required
        />
        <Textarea
          label="Explanation"
          name="explanation"
          rows={2}
          maxLength={300}
          value={form.values.explanation}
          onChange={(event) => form.change({ explanation: event.target.value })}
          error={form.errors.explanation}
          required
        />
        <p className="text-xs text-muted">The original extracted value stays in the record and its history.</p>
      </div>
    </Modal>
  );
}
