import { Link, useLocation } from "react-router-dom";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { cn } from "../../lib/utils";

const BANNERS = {
  "Registration Pending": {
    tone: "info",
    text: "Verify your email and phone to open the Sandbox.",
    link: "View status",
  },
  "Additional Information Required": {
    tone: "warning",
    text: "Octify needs more information before approving Production.",
    link: "Update application",
  },
  Rejected: { tone: "danger", text: "Production access wasn't approved.", link: "View details" },
  Suspended: { tone: "danger", text: "Some features are restricted.", link: "View details" },
  Closed: { tone: "danger", text: "This account is closed. Data export and support only.", link: "View details" },
};

const TONES = {
  info: { box: "bg-info-soft text-info", icon: Info },
  warning: { box: "bg-warning-soft text-warning", icon: TriangleAlert },
  danger: { box: "bg-danger-soft text-danger", icon: CircleAlert },
};

/*
  Onboarding status (PR-022) shown across the portal only when the company has to act or is blocked.
  Other statuses show on the Dashboard checklist, the sidebar company card and the Onboarding page.
*/
export function OnboardingBanner() {
  const status = useOnboardingStatus();
  const { pathname } = useLocation();
  const banner = BANNERS[status];
  if (!banner || pathname.startsWith("/onboarding")) return null;
  const { box, icon: Icon } = TONES[banner.tone];
  return (
    <div
      className={cn(
        "print-hide flex items-center justify-between gap-3 border-b border-line px-4 py-2 text-xs sm:px-6 sm:text-sm",
        box,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="hidden sm:inline">Onboarding status: </span>
          <strong>{status}</strong>
          <span className="hidden md:inline">. {banner.text}</span>
        </span>
      </span>
      <Link to="/onboarding" className="shrink-0 font-medium whitespace-nowrap underline underline-offset-2">
        <span className="sm:hidden">View</span>
        <span className="hidden sm:inline">{banner.link}</span>
      </Link>
    </div>
  );
}
