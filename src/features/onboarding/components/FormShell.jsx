import { Link } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { PageHeader } from "../../../components/ui/PageHeader";
import { formatDateTime } from "../../../lib/formatters";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { getStepState } from "../utils/onboardingRules";
import { OnboardingSteps } from "./OnboardingSteps";
import { SectionRequests } from "./ReviewerRequests";

/*
  Page frame for each application step: back link, step bar, notices, the form and its buttons.
  When the application can't be changed, every field is disabled through the fieldset.
*/
export function FormShell({
  section,
  title,
  description,
  readOnly,
  readOnlyReason,
  form,
  submitLabel = "Save and continue",
  children,
}) {
  const state = useOnboardingStore();
  const savedAt = state.savedAt[section];
  return (
    <div className="max-w-6xl">
      <Link
        to="/onboarding"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Onboarding overview
      </Link>
      <PageHeader title={title} description={description} />
      <div className="flex flex-col gap-6">
        <OnboardingSteps stepState={getStepState(state)} />

        {readOnly && (
          <Alert tone="info" title="View only">
            {readOnlyReason}
          </Alert>
        )}
        <SectionRequests requests={state.requests} section={section} />

        <form noValidate onSubmit={form.saveAndContinue} className="flex flex-col gap-6">
          <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-6">
            {children}
          </fieldset>

          {!readOnly && (
            <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 2xl:-mx-10 2xl:px-10">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-h-5 text-xs" aria-live="polite">
                  {form.saveError ? (
                    <span className="font-medium text-danger">Couldn't save. Please try again.</span>
                  ) : form.notice ? (
                    <span className="font-medium text-success">{form.notice}</span>
                  ) : Object.keys(form.errors).length ? (
                    <span className="font-medium text-danger">
                      {Object.keys(form.errors).length} field(s) need attention.
                    </span>
                  ) : savedAt ? (
                    <span className="text-muted">Last saved {formatDateTime(savedAt)}</span>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={form.saveDraft} disabled={form.saving}>
                    Save draft
                  </Button>
                  <Button type="submit" loading={form.saving}>
                    {submitLabel}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </form>
        {readOnly && (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Lock className="size-3.5" aria-hidden="true" />
            Fields are locked while your application can't be changed.
          </p>
        )}
      </div>
    </div>
  );
}
