import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Wallet } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { formatDate } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { FormSection } from "../components/FormSection";
import { FormShell } from "../components/FormShell";
import { AGREEMENTS, PLANS } from "../data/onboardingConfig";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useSectionForm } from "../hooks/useSectionForm";
import { validateAgreements } from "../utils/onboardingRules";

function AgreementModal({ agreement, onClose, onAccept, canAccept }) {
  return (
    <Modal
      title={agreement.title}
      description={`Version ${agreement.version}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canAccept && <Button onClick={onAccept}>I accept</Button>}
        </>
      }
    >
      <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto text-sm text-ink-soft">
        <p className="font-medium text-ink">{agreement.summary}</p>
        <p>
          The full legal text is supplied by Octify's legal team and loads here from the agreements service. This
          preview shows its summary only.
        </p>
      </div>
    </Modal>
  );
}

// Agreements and commercial arrangement, both checked before the request is sent (PR-025, PR-293).
export default function AgreementsPage() {
  const access = useApplicationAccess();
  const form = useSectionForm("agreements", validateAgreements, "/onboarding/review");
  const { values, update, errors } = form;
  const [reading, setReading] = useState(null);

  const setAccepted = (id, accepted) => {
    const next = { ...values.accepted };
    if (accepted) next[id] = { at: new Date().toISOString(), by: values.signerName || "You" };
    else delete next[id];
    update({ accepted: next });
  };

  return (
    <FormShell
      section="agreements"
      title="Agreements & plan"
      description="Accept Octify's agreements and choose how you'll be charged."
      readOnly={access.readOnly}
      readOnlyReason={access.reason}
      form={form}
    >
      <FormSection title="Agreements" description="Read and accept each one on behalf of your company.">
        <ul className="flex flex-col divide-y divide-line rounded-xl border border-line">
          {AGREEMENTS.map((agreement) => {
            const accepted = values.accepted[agreement.id];
            return (
              <li key={agreement.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-ink-soft">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {agreement.title} <span className="font-normal text-muted">· {agreement.version}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{agreement.summary}</p>
                  {accepted && (
                    <p className="mt-1 text-xs font-medium text-success">
                      Accepted by {accepted.by} on {formatDate(accepted.at)}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {/* A link, not a button, so it still works when the form's fieldset is disabled. */}
                  <a
                    href={`#agreement-${agreement.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      setReading(agreement);
                    }}
                    className="text-sm font-semibold text-brand-fg hover:underline"
                  >
                    Read
                  </a>
                  <Checkbox
                    name={`agreement.${agreement.id}`}
                    checked={Boolean(accepted)}
                    onChange={(event) => setAccepted(agreement.id, event.target.checked)}
                    error={errors[`agreement.${agreement.id}`] && "Required"}
                    label="Accept"
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Accepted by"
            name="signerName"
            autoComplete="name"
            value={values.signerName}
            onChange={(event) => update({ signerName: event.target.value })}
            error={errors.signerName}
            hint="Must be allowed to sign for the company"
            required
          />
          <Input
            label="Job title"
            name="signerTitle"
            autoComplete="organization-title"
            value={values.signerTitle}
            onChange={(event) => update({ signerTitle: event.target.value })}
            error={errors.signerTitle}
            required
          />
        </div>
      </FormSection>

      <FormSection title="Commercial arrangement" description="You can change plans later with Octify's approval.">
        <Alert tone="info" title="Every plan is prepaid">
          Verifications are paid from your wallet. New sessions need enough balance. Only sessions already in progress
          can take the wallet below zero, to a limit of <span className="whitespace-nowrap">−$25</span>, before services
          pause.
        </Alert>
        <fieldset aria-describedby={errors.plan ? "plan-error" : undefined}>
          <legend className="text-sm font-medium text-ink">
            Plan
            <span className="text-danger" aria-hidden="true">
              {" "}
              *
            </span>
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {PLANS.map((plan) => {
              const selected = values.plan === plan.id;
              return (
                <label
                  key={plan.id}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-fg",
                    selected ? "border-brand bg-brand-soft/50" : "border-line-strong hover:border-ink/25",
                    errors.plan && !selected && "border-danger/60",
                  )}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={plan.id}
                    checked={selected}
                    onChange={() => update({ plan: plan.id })}
                    className="peer sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{plan.title}</span>
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full border-2",
                        selected ? "border-brand" : "border-line-strong",
                      )}
                      aria-hidden="true"
                    >
                      {selected && <span className="size-2.5 rounded-full bg-brand" />}
                    </span>
                  </span>
                  <span className="text-xs text-muted">{plan.text}</span>
                </label>
              );
            })}
          </div>
          {errors.plan && (
            <p id="plan-error" className="mt-2 text-xs font-medium text-danger">
              {errors.plan}
            </p>
          )}
        </fieldset>
        <p className="flex items-center gap-2 text-xs text-muted">
          <Wallet className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Your price list is shown in{" "}
            <Link to="/billing" className="font-semibold text-brand-fg hover:underline">
              Wallet & Billing
            </Link>{" "}
            once the plan is approved.
          </span>
        </p>
      </FormSection>

      <AnimatePresence>
        {reading && (
          <AgreementModal
            agreement={reading}
            canAccept={!access.readOnly && !values.accepted[reading.id]}
            onClose={() => setReading(null)}
            onAccept={() => {
              setAccepted(reading.id, true);
              setReading(null);
            }}
          />
        )}
      </AnimatePresence>
    </FormShell>
  );
}
