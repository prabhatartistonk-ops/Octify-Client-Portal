import { Link } from "react-router-dom";
import { FlaskConical, Info } from "lucide-react";
import { DEMO_COMPANY } from "../../lib/demoData";
import { useWorkspaceStore } from "../../stores/useWorkspaceStore";

// Always visible in Sandbox so test data is never mistaken for live data (PR-259).
export function SandboxBanner() {
  const environment = useWorkspaceStore((state) => state.environment);
  if (environment !== "sandbox") return null;
  return (
    <div className="flex items-center justify-center gap-2 bg-sandbox-soft px-4 py-1.5 text-center text-xs font-medium text-sandbox">
      <FlaskConical className="size-3.5" aria-hidden="true" />
      Sandbox: test data only, no real charges.
    </div>
  );
}

// Shown until the company is Production Active (PR-022).
export function OnboardingBanner() {
  if (DEMO_COMPANY.onboardingStatus === "Production Active") return null;
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line bg-info-soft px-4 py-2 text-xs text-info sm:px-6 sm:text-sm">
      <span className="flex min-w-0 items-center gap-2">
        <Info className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="hidden sm:inline">Onboarding status: </span>
          <strong>{DEMO_COMPANY.onboardingStatus}</strong>
          <span className="hidden md:inline">. Complete onboarding to unlock Production.</span>
        </span>
      </span>
      <Link to="/onboarding" className="shrink-0 font-medium whitespace-nowrap underline underline-offset-2">
        <span className="sm:hidden">Continue</span>
        <span className="hidden sm:inline">Continue onboarding</span>
      </Link>
    </div>
  );
}
