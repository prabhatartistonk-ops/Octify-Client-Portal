import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { SandboxAccessCard, ProductionAccessCard } from "../components/AccessCards";
import { ConditionsCard } from "../components/ConditionsCard";
import { DecisionHistory } from "../components/DecisionHistory";
import { DemoStatusSwitcher } from "../components/DemoStatusSwitcher";
import { RequirementsCard } from "../components/RequirementsCard";
import { RestrictedNotice } from "../components/RestrictedNotice";
import { ReviewerRequests } from "../components/ReviewerRequests";
import { StatusHero } from "../components/StatusHero";
import { StatusTimeline } from "../components/StatusTimeline";
import { PRODUCTION_STATUS, RESTRICTED_STATUSES, STEPS } from "../data/onboardingConfig";
import { DEMO_SANDBOX_USAGE } from "../data/onboardingDemo";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { getRequirements, getStepState } from "../utils/onboardingRules";

function StatusAction({ status, canManage, nextStep }) {
  const navigate = useNavigate();
  const setEnvironment = useWorkspaceStore((state) => state.setEnvironment);
  const [sent, setSent] = useState(false);

  if (status === "Registration Pending")
    return (
      <Button variant="outline" onClick={() => setSent(true)} disabled={sent}>
        {sent ? "Verification email sent" : "Resend verification email"}
      </Button>
    );
  if (status === PRODUCTION_STATUS)
    return (
      <Button
        onClick={() => {
          setEnvironment("production");
          navigate("/dashboard");
        }}
      >
        Switch to Production
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    );
  if (status === "Rejected")
    return (
      <Link to="/support" className={buttonClasses({ variant: "outline" })}>
        Contact support
      </Link>
    );
  if (
    canManage &&
    ["Sandbox Active", "Business Information Required", "Additional Information Required"].includes(status)
  )
    return (
      <Link to={nextStep.to} className={buttonClasses()}>
        {status === "Sandbox Active" ? "Apply for Production" : "Continue application"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    );
  if (["Under Review", "Approved"].includes(status))
    return (
      <Link to="/onboarding/review" className={buttonClasses({ variant: "outline" })}>
        View application
      </Link>
    );
  return null;
}

// 3.2 Onboarding status, with sandbox access (3.3) and the review outcome (3.6, 3.7).
export default function OnboardingOverviewPage() {
  const state = useOnboardingStore();
  const access = useApplicationAccess();
  const { status } = state;
  const restricted = RESTRICTED_STATUSES.includes(status);
  const requirements = getRequirements(state);
  const stepState = getStepState(state);
  const nextStep = STEPS.find((step) => !stepState[step.id]) ?? STEPS[STEPS.length - 1];
  const showRequirements = !restricted && ![PRODUCTION_STATUS, "Approved", "Rejected"].includes(status);
  const showProgress = ["Sandbox Active", "Business Information Required", "Additional Information Required"].includes(
    status,
  );
  const stepsDone = STEPS.slice(0, 3).filter((step) => stepState[step.id]).length;

  return (
    <>
      <PageHeader
        title="Company onboarding"
        description="Your path from the free Sandbox to verifying real customers in Production."
      />
      <div className="flex flex-col gap-6">
        <DemoStatusSwitcher />

        {restricted ? (
          <RestrictedNotice status={status} reason={state.reason} />
        ) : (
          <StatusHero
            status={status}
            submittedAt={state.submittedAt}
            reference={state.reference}
            progress={showProgress ? { done: stepsDone, total: 3 } : null}
            action={<StatusAction status={status} canManage={access.canManage} nextStep={nextStep} />}
          />
        )}

        {!access.canManage && !restricted && (
          <Alert tone="info">
            You can follow the application here. Only an Admin or Manager can change it or send it to Octify.
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
            {status === "Additional Information Required" && state.requests.length > 0 && (
              <ReviewerRequests requests={state.requests} />
            )}
            {status === "Rejected" && state.reason && (
              <Alert tone="danger" title="Reason from Octify">
                {state.reason}
              </Alert>
            )}
            {status === "Approved" && (
              <Alert tone="success" title="Activation in progress">
                Octify is switching on Production for your company. The Production switch in the top bar unlocks when
                the status changes to Production Active.
              </Alert>
            )}
            <ConditionsCard conditions={state.conditions} />
            {showRequirements && (
              <RequirementsCard requirements={requirements} editable={access.canManage && !access.readOnly} />
            )}
            <DecisionHistory history={state.history} />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <StatusTimeline status={status} />
            <SandboxAccessCard
              available={!["Registration Pending", "Suspended", "Closed"].includes(status)}
              status={status}
              usage={DEMO_SANDBOX_USAGE}
              role={access.role}
            />
            <ProductionAccessCard active={status === PRODUCTION_STATUS} />
          </div>
        </div>
      </div>
    </>
  );
}
